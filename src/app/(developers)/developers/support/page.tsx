import type { Metadata } from 'next';
import { DeveloperSupportForm } from '@/components/developers/developer-support-form';

export const metadata: Metadata = {
  title: 'Developer & API Support | Croloft',
  description:
    'Dispatch API payloads, webhook triggers, OAuth diagnostics, and SDK issues to Croloft engineering.',
};

export default function DeveloperSupportPage() {
  return <DeveloperSupportForm />;
}