import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/app/_lib/stripe';
import { ALLOWED_COUNTRIES, getShippingRates, getShippingRegion, resolveRateForCountry } from '@/app/_lib/shippingSettings';
import { readChunkedMetadataValue } from '@/app/_lib/stripeMetadataChunks';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { paymentIntentId, cancelToken, country } = body;

    if (
      typeof paymentIntentId !== 'string' || !paymentIntentId ||
      typeof cancelToken !== 'string' || !cancelToken ||
      typeof country !== 'string' || !country
    ) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const stripe = getStripe();
    const clientAccountId = process.env.STRIPE_CONNECT_CLIENT_ACCOUNT_ID?.trim() || undefined;
    const stripeOpts = clientAccountId ? { stripeAccount: clientAccountId } : undefined;

    // Retrieve the PI to validate the cancel token and read item types
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId, stripeOpts);

    // Validate cancel token (acts as a lightweight ownership check)
    if (pi.metadata.cancel_token !== cancelToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Don't update collection orders — shipping is always free
    if (pi.metadata.collection === 'true') {
      return NextResponse.json({ shippingRate: 0, total: pi.amount });
    }

    if (!ALLOWED_COUNTRIES[await getShippingRegion()].includes(country)) {
      return NextResponse.json({ error: 'We do not ship to this country' }, { status: 400 });
    }

    // Only update while the PI can still be modified
    const updatable = ['requires_payment_method', 'requires_confirmation', 'requires_action'];
    if (!updatable.includes(pi.status)) {
      return NextResponse.json({ error: 'Payment intent cannot be updated' }, { status: 400 });
    }

    // Parse item types from reserved_items metadata
    let itemTypes: string[] = [];
    try {
      const reserved = JSON.parse(readChunkedMetadataValue(pi.metadata, 'reserved_items') || '[]') as { type?: string }[];
      itemTypes = reserved.map((r) => r.type ?? 'artwork');
    } catch {
      // default empty — will use artwork rate
    }

    const rates = await getShippingRates();
    const newShippingRate = resolveRateForCountry(rates, itemTypes, country);
    const prevShipping = parseInt(pi.metadata.shipping_amount ?? '0', 10);
    const subtotal = pi.amount - prevShipping;
    const newTotal = subtotal + newShippingRate;

    await stripe.paymentIntents.update(
      paymentIntentId,
      {
        amount: newTotal,
        // Keep the platform fee at 1% of the new total (see payment-intent/route.ts)
        ...(clientAccountId ? { application_fee_amount: Math.round(newTotal * 0.01) } : {}),
        metadata: { shipping_amount: String(newShippingRate) },
      },
      stripeOpts,
    );

    return NextResponse.json({ shippingRate: newShippingRate, total: newTotal });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update shipping';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
