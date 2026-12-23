import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/app/_lib/stripe';
import { createServerSupabase } from '@/app/_lib/supabase';
import { getShippingRates, resolveShippingRate } from '@/app/_lib/shippingSettings';
import { chunkMetadataValue } from '@/app/_lib/stripeMetadataChunks';
import { RESERVATION_MINUTES } from '@/app/_lib/reservations';
import type Stripe from 'stripe';
import { rateLimitResponse } from '@/app/_lib/rateLimit';

interface CartLineItem {
  priceId: string;
  quantity: number;
}

export async function POST(req: NextRequest) {
  // Each checkout reserves stock for 30 minutes, so cap how often one visitor can do it.
  const limited = rateLimitResponse(req, 'checkout', 10, 10 * 60 * 1000);
  if (limited) return limited;

  let reservations: { stripe_price_id: string; qty: number }[] = [];
  try {
    const body = await req.json();

    let lineItems: CartLineItem[];
    if (Array.isArray(body.items)) {
      lineItems = body.items as CartLineItem[];
    } else {
      return NextResponse.json({ error: 'Missing items' }, { status: 400 });
    }
    const collect = body.collect === true;

    if (lineItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    for (const item of lineItems) {
      if (typeof item.priceId !== 'string' || !item.priceId) {
        return NextResponse.json({ error: 'Invalid price ID' }, { status: 400 });
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return NextResponse.json({ error: 'Quantity must be a positive integer' }, { status: 400 });
      }
    }

    // Combine repeated items: reserve_stock checks each line separately, so the same
    // item listed twice could otherwise take its stock below zero.
    const quantities = new Map<string, number>();
    for (const { priceId, quantity } of lineItems) {
      quantities.set(priceId, (quantities.get(priceId) ?? 0) + quantity);
    }
    lineItems = Array.from(quantities, ([priceId, quantity]) => ({ priceId, quantity }));

    // ── Reserve stock atomically ────────────────────────────────────
    const supabase = createServerSupabase();
    reservations = lineItems.map((i) => ({
      stripe_price_id: i.priceId,
      qty: i.quantity,
    }));

    const { data: result, error: reserveError } = await supabase.rpc(
      'reserve_stock',
      { items: reservations }
    );

    if (reserveError) {
      return NextResponse.json({ error: 'Failed to verify stock' }, { status: 500 });
    }

    const failed = (result as { stripe_price_id: string; title: string; reserved: boolean }[])
      .filter((r) => !r.reserved);

    if (failed.length > 0) {
      // New reserve_stock is all-or-nothing: if any item failed, nothing was
      // decremented, so no restore_stock call is needed.
      return NextResponse.json(
        {
          error: `Out of stock: ${failed.map((f) => f.title).join(', ')}`,
          outOfStock: failed.map((f) => f.title),
        },
        { status: 409 }
      );
    }

    // ── Fetch price + product data ──────────────────────────────────
    const stripe = getStripe();
    const prices = await Promise.all(
      lineItems.map((item) => stripe.prices.retrieve(item.priceId, { expand: ['product'] }))
    );

    const priceIds = lineItems.map((item) => item.priceId);
    const { data: productRows } = await supabase
      .from('products')
      .select('stripe_price_id, type')
      .in('stripe_price_id', priceIds);
    const typeByPriceId = new Map<string, string>();
    for (const row of productRows ?? []) {
      if (row.stripe_price_id) typeByPriceId.set(row.stripe_price_id, row.type ?? 'artwork');
    }

    const enrichedReservations = reservations.map((r, i) => ({
      ...r,
      title: (prices[i].product as Stripe.Product)?.name ?? 'Unknown',
      price: (prices[i].unit_amount ?? 0) * lineItems[i].quantity,
      image: ((prices[i].product as Stripe.Product)?.images?.[0] ?? '') as string,
      type: typeByPriceId.get(r.stripe_price_id) ?? 'artwork',
    }));

    // ── Calculate totals ────────────────────────────────────────────
    const shippingRates = await getShippingRates();
    const itemTypes = enrichedReservations.map((r) => r.type);
    const shippingRatePence = collect ? 0 : resolveShippingRate(shippingRates, itemTypes);
    const subtotal = prices.reduce((sum, price, i) => {
      return sum + (price.unit_amount ?? 0) * lineItems[i].quantity;
    }, 0);
    const totalAmount = subtotal + shippingRatePence;

    // ── Create PaymentIntent as a direct charge on Anna's connected account ──
    // Creating the PI with { stripeAccount } makes Anna the merchant of record:
    // Stripe processing fees are deducted from her balance, not the platform's.
    // application_fee_amount flows back to the platform (Lewis's 1%).
    const clientAccountId = process.env.STRIPE_CONNECT_CLIENT_ACCOUNT_ID?.trim() || undefined;
    const applicationFeeAmount = clientAccountId
      ? Math.round(totalAmount * 0.01)
      : undefined;

    const cancelToken = crypto.randomUUID();

    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount: totalAmount,
        currency: 'gbp',
        automatic_payment_methods: { enabled: true },
        ...(applicationFeeAmount !== undefined
          ? { application_fee_amount: applicationFeeAmount }
          : {}),
        metadata: {
          ...chunkMetadataValue('reserved_items', JSON.stringify(enrichedReservations)),
          shipping_amount: String(shippingRatePence),
          cancel_token: cancelToken,
          reservation_expires_at: String(Math.floor(Date.now() / 1000) + RESERVATION_MINUTES * 60),
          ...(collect ? { collection: 'true' } : {}),
        },
      },
      // Passing stripeAccount here is what makes this a direct charge.
      // Without this the platform (Lewis) would be charged Stripe fees.
      clientAccountId ? { stripeAccount: clientAccountId } : undefined,
    );

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      cancelToken,
      total: totalAmount,
      shippingRate: shippingRatePence,
      stripeAccount: clientAccountId ?? null,
      collect,
    });
  } catch (err: unknown) {
    // If anything after reserve_stock fails (e.g. Stripe minimum amount error),
    // restore the stock so it isn't stuck at 0 with no PI to cancel.
    if (reservations && reservations.length > 0) {
      try {
        const supabaseForRestore = createServerSupabase();
        await supabaseForRestore.rpc('restore_stock', { items: reservations });
      } catch (restoreErr) {
        console.error('Failed to restore stock after PI creation error:', restoreErr);
      }
    }
    const message = err instanceof Error ? err.message : 'Failed to create payment';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
