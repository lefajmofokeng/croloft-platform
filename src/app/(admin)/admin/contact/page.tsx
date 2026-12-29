import { createAdminClient } from '@/lib/supabase/admin';
import type {
  ContactInquiryRecord,
  ContactReportRecord,
} from '@/lib/contact-shared';
import { AdminContactInbox } from '@/components/contact/admin-contact-inbox';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;

export default async function AdminContactPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; highlight?: string; page?: string }>;
}) {
  const { tab, highlight, page: rawPage } = await searchParams;
  const page = Math.max(1, Number.parseInt(rawPage ?? '1', 10) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const admin = createAdminClient();

  const [inqRes, repRes] = await Promise.all([
    admin
      .from('contact_inquiries')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to),
    admin
      .from('contact_reports')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to),
  ]);

  const inquiries = (inqRes.data ?? []) as ContactInquiryRecord[];
  const reports = (repRes.data ?? []) as ContactReportRecord[];

  return (
    <AdminContactInbox
      initialInquiries={inquiries}
      initialReports={reports}
      inquiriesTotal={inqRes.count ?? 0}
      reportsTotal={repRes.count ?? 0}
      page={page}
      pageSize={PAGE_SIZE}
      initialTab={tab === 'reports' ? 'reports' : 'inquiries'}
      highlightId={highlight}
    />
  );
}