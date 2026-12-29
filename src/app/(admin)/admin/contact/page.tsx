import { createAdminClient } from '@/lib/supabase/admin';
import type {
  ContactInquiryRecord,
  ContactReportRecord,
} from '@/lib/contact-shared';
import { AdminContactInbox } from '@/components/contact/admin-contact-inbox';

export const dynamic = 'force-dynamic';

export default async function AdminContactPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; highlight?: string }>;
}) {
  const { tab, highlight } = await searchParams;
  const admin = createAdminClient();

  const [inqRes, repRes] = await Promise.all([
    admin
      .from('contact_inquiries')
      .select('*')
      .order('created_at', { ascending: false }),
    admin
      .from('contact_reports')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  const inquiries = (inqRes.data ?? []) as ContactInquiryRecord[];
  const reports = (repRes.data ?? []) as ContactReportRecord[];

  return (
    <AdminContactInbox
      initialInquiries={inquiries}
      initialReports={reports}
      initialTab={tab === 'reports' ? 'reports' : 'inquiries'}
      highlightId={highlight}
    />
  );
}