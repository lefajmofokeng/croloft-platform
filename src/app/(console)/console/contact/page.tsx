import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/contact-form';

export const metadata: Metadata = {
  title: 'Contact Support | Croloft Console',
  description:
    'Reach Croloft directly from your client console for scope updates, support, or form reporting.',
};

export default function ConsoleContactPage() {
  return (
    <ContactForm
      surface="console"
      backHref="/console"
      backLabel="Back to Console"
      headline="Console Support & Inquiries"
      intro="Need help with an active project, invoice, or deployment? Submit your request directly to the Croloft team."
    />
  );
}