import type { Metadata } from 'next';
import { PolicyPage, PolicySection, ContactEmail, PolicyLink } from '@/app/_components/UI/Layout/PolicyPage';

export const metadata: Metadata = {
  title: 'Delivery',
  description: 'How and when Anna Maia Art posts paintings and prints.',
  alternates: { canonical: 'https://annamaiaart.com/delivery' },
};

export default function DeliveryPage() {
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
        <p>The delivery charge for your order is shown at checkout before you pay.</p>
        <p>
          When collection is offered at checkout, you can choose to collect your order from Edinburgh free of
          charge. We&apos;ll email you to arrange a time.
        </p>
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
