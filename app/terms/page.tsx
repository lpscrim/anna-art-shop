import type { Metadata } from 'next';
import { PolicyPage, PolicySection, ContactEmail, BusinessAddress, PolicyLink } from '@/app/_components/UI/Layout/PolicyPage';

export const metadata: Metadata = {
  title: 'Terms of Sale',
  description: 'The terms that apply when you buy artwork from Anna Maia Art.',
  alternates: { canonical: 'https://annamaiaart.com/terms' },
};

export default function TermsPage() {
  return (
    <PolicyPage title="Terms of Sale">
      <PolicySection heading="About us">
        <p>
          This shop is run by Anna Maia Art, the studio of the artist Anna Maia Zaitseva. Our address is:
        </p>
        <BusinessAddress />
        <p>
          You can contact us at <ContactEmail />.
        </p>
      </PolicySection>

      <PolicySection heading="Your order">
        <p>
          When you pay at checkout, you are making an offer to buy. Our contract with you starts when your payment
          goes through and we email to confirm your order. If we can&apos;t accept your order, for example because
          the artwork has just sold, we&apos;ll let you know and refund you in full.
        </p>
        <p>These terms are for customers buying for their own personal use.</p>
      </PolicySection>

      <PolicySection heading="Prices and payment">
        <p>
          Prices are in pounds sterling. The delivery charge is added at checkout and shown before you pay. Payment
          is taken in full when you order and is handled securely by Stripe.
        </p>
      </PolicySection>

      <PolicySection heading="The artwork">
        <p>
          Every effort is made to show each artwork accurately, but colours can look different on different
          screens. Original paintings are one of a kind, and handmade work may show small variations that are part
          of its character.
        </p>
        <p>
          Buying an artwork gives you ownership of the physical piece. Copyright stays with the artist, so the
          image may not be reproduced, printed or used commercially without written permission.
        </p>
      </PolicySection>

      <PolicySection heading="Delivery, cancellation and returns">
        <p>
          See our <PolicyLink href="/delivery">delivery</PolicyLink> and{' '}
          <PolicyLink href="/returns">returns</PolicyLink> pages. You have 14 days from delivery to cancel for any
          reason.
        </p>
      </PolicySection>

      <PolicySection heading="Our responsibility to you">
        <p>
          We are responsible for loss or damage you suffer that is a foreseeable result of us breaking these terms
          or failing to take reasonable care. We don&apos;t exclude or limit our liability where it would be
          unlawful to do so, including your rights under consumer law.
        </p>
      </PolicySection>

      <PolicySection heading="Your information">
        <p>
          How we use your personal information is explained in our <PolicyLink href="/privacy">privacy</PolicyLink>{' '}
          page.
        </p>
      </PolicySection>

      <PolicySection heading="Law">
        <p>
          These terms are governed by Scots law. If you live elsewhere in the UK, you can also bring proceedings in
          the courts where you live.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
