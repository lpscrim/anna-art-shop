import type { Metadata } from 'next';
import { PolicyPage, PolicySection, ContactEmail, BusinessAddress } from '@/app/_components/UI/Layout/PolicyPage';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What personal information Anna Maia Art collects, why, and your rights.',
  alternates: { canonical: 'https://annamaiaart.com/privacy' },
};

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy">
      <PolicySection heading="Who we are">
        <p>
          This website is run by Anna Maia Art, which is responsible for the personal information collected here.
          You can contact us at <ContactEmail /> or by post:
        </p>
        <BusinessAddress />
      </PolicySection>

      <PolicySection heading="What we collect and why">
        <p>
          <strong className="font-medium">When you buy something:</strong> your name, email address, phone number,
          and delivery and billing addresses. We use these to process, post and support your order, and to email
          you about it. We need this information to fulfil our contract with you.
        </p>
        <p>
          <strong className="font-medium">When you join the mailing list:</strong> your email address, which we use
          to send occasional news about new work and exhibitions. We only do this with your consent, and every
          email has a link to unsubscribe.
        </p>
        <p>
          <strong className="font-medium">When you email us:</strong> your email address and whatever you choose to
          tell us, so we can reply.
        </p>
      </PolicySection>

      <PolicySection heading="Payments">
        <p>
          Payments are handled by Stripe. Your card details go straight to Stripe and are never seen or stored by
          us. Stripe&apos;s own privacy policy applies to the information it processes.
        </p>
      </PolicySection>

      <PolicySection heading="Who we share it with">
        <p>We never sell your information. We only share it with the services that help us run the shop:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Stripe, to take payments and keep order records</li>
          <li>Resend, to send order emails</li>
          <li>Brevo, to send the mailing list</li>
          <li>Vercel, which hosts this website</li>
          <li>Royal Mail, which receives your name and address to deliver your order</li>
          <li>Lewis Scrimgeour, who maintains this website and receives copies of order emails for support</li>
        </ul>
        <p>
          Some of these services may store information outside the UK. Where they do, they use safeguards
          recognised under UK data protection law.
        </p>
      </PolicySection>

      <PolicySection heading="Cookies and browser storage">
        <p>
          We don&apos;t use advertising or analytics cookies. Your basket and checkout progress are kept in your
          own browser so they survive a page refresh. Stripe may set cookies during checkout to prevent fraud.
        </p>
      </PolicySection>

      <PolicySection heading="How long we keep it">
        <p>
          Order records are kept for as long as we need them for tax and accounting, usually six years. Mailing
          list addresses are kept until you unsubscribe. Emails are kept for as long as they are useful for
          answering you.
        </p>
      </PolicySection>

      <PolicySection heading="Your rights">
        <p>
          You can ask to see the personal information we hold about you, and ask us to correct it, delete it or
          stop using it. To do this, email <ContactEmail />.
        </p>
        <p>
          If you&apos;re unhappy with how we&apos;ve handled your information, you can complain to the Information
          Commissioner&apos;s Office at{' '}
          <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-muted-foreground transition-colors">
            ico.org.uk
          </a>
          . We&apos;d appreciate the chance to put it right first.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
