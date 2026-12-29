import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/contact-form';

export const metadata: Metadata = {
  title: 'Contact | Croloft',
  description:
    'Get in touch with Croloft for software development, IT infrastructure, proposals, or support.',
};

export default function PublicContactPage() {
  return (
    <ContactForm
      surface="public"
      backHref="/"
      backLabel="Back to Home"
      headline="Croloft Contact Form"
      intro="Thank you for your interest in Croloft. Please complete the form below to get in touch with our development and support teams."
    />
  );
}