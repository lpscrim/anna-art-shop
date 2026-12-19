import type { Metadata } from 'next';
import { PolicyPage, PolicySection, ContactEmail, BusinessAddress } from '@/app/_components/UI/Layout/PolicyPage';

export const metadata: Metadata = {
  title: 'Returns & Refunds',
  description: 'Cancelling an order, returning an artwork and what happens if something arrives damaged.',
  alternates: { canonical: 'https://annamaiaart.com/returns' },
};

export default function ReturnsPage() {
  return (
    <PolicyPage title="Returns & Refunds">
      <PolicySection heading="Changed your mind?">
        <p>
          You can cancel your order for any reason within 14 days of the day it is delivered to you. To cancel,
          email <ContactEmail /> with your name and what you ordered. You don&apos;t need to give a reason.
        </p>
        <p>
          Once you&apos;ve told us, please send the artwork back within 14 days. Return postage is paid by you.
          Please pack it as carefully as it arrived, as it remains your responsibility until it reaches us. We
          recommend a tracked service.
        </p>
        <p>Send returns to:</p>
        <BusinessAddress />
      </PolicySection>

      <PolicySection heading="Your refund">
        <p>
          We&apos;ll refund the price you paid for the artwork plus the standard delivery charge you paid to have
          it sent to you.
        </p>
        <p>
          Refunds are made to your original payment method within 14 days of us receiving the artwork back, or of
          you showing us you&apos;ve sent it, whichever is sooner.
        </p>
        <p>
          If an artwork comes back damaged because it was handled more than needed to look at it, or was badly
          packed, we may take the loss in value off your refund.
        </p>
      </PolicySection>

      <PolicySection heading="Damaged, faulty or not as described">
        <p>
          If your order arrives damaged, is faulty, or isn&apos;t what was described, please get in touch at{' '}
          <ContactEmail />. It helps a lot if you can contact us within a few days of delivery and include photos
          of the artwork and the packaging.
        </p>
        <p>We&apos;ll arrange the return for you and send a replacement.</p>
        <p>
          Original paintings are one of a kind, so they can&apos;t be replaced like for like. In that case
          we&apos;ll talk to you about a new piece instead, or give you a full refund if you prefer.
        </p>
      </PolicySection>

      <PolicySection heading="Your legal rights">
        <p>
          Nothing on this page affects your legal rights as a consumer. Under UK law, goods must be as described,
          fit for purpose and of satisfactory quality.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
