import type { Metadata } from 'next';
import { PolicyPage, PolicySection, ContactEmail, PolicyLink } from '@/app/_components/UI/Layout/PolicyPage';
import { getCollectionEnabled, getUkDisplayRates } from '@/app/_lib/shippingSettings';

// Saving delivery settings in admin refreshes this page; the hourly refresh is a fallback.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Delivery',
  description: 'How and when Anna Maia Art posts paintings and prints.',
  alternates: { canonical: 'https://annamaiaart.com/delivery' },
};

function formatCharge(pence: number) {
  if (pence === 0) return 'free';
  return `£${pence % 100 === 0 ? pence / 100 : (pence / 100).toFixed(2)}`;
}

export default async function DeliveryPage() {
  const [rates, collectionEnabled] = await Promise.all([getUkDisplayRates(), getCollectionEnabled()]);

  return (
    <PolicyPage title="Delivery">
      <PolicySection heading="When your order is posted">
        <p>
          Orders are posted within 72 hours of being placed, unless the artwork&apos;s listing says otherwise.
          You&apos;ll get an email to confirm your order as soon as it is paid for.
        </p>
      </PolicySection>

      <PolicySection heading="How it is sent">
        <p>
          Artworks are carefully packed and sent with Royal Mail Tracked, so your parcel can be followed all the
          way to your door. Delivery times after posting depend on Royal Mail.
        </p>
      </PolicySection>

      <PolicySection heading="Where we deliver">
        <p>
          The shop currently delivers within the United Kingdom only. If you live elsewhere and would like to buy a
          piece, email <ContactEmail /> and we&apos;ll see what we can do.
        </p>
      </PolicySection>

      <PolicySection heading="Delivery charges">
        {rates ? (
          <>
            <p>UK delivery is charged once per order, however many pieces you buy:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Orders with an original artwork: {formatCharge(rates.artworkRate)}</li>
              <li>Orders with prints only: {formatCharge(rates.printRate)}</li>
            </ul>
            <p>The charge is also shown at checkout before you pay.</p>
          </>
        ) : (
          <p>The delivery charge for your order is shown at checkout before you pay.</p>
        )}
        {collectionEnabled && (
          <p>
            You can also choose at checkout to collect your order from Edinburgh free of charge. We&apos;ll email
            you to arrange a time.
          </p>
        )}
      </PolicySection>

      <PolicySection heading="If something goes wrong">
        <p>
          Your order is our responsibility until it reaches you. If it hasn&apos;t arrived when you expected, or
          arrives damaged, please email <ContactEmail />. See <PolicyLink href="/returns">returns</PolicyLink> for
          damaged or faulty items.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
