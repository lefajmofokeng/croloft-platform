export type ContactSurface = 'public' | 'console';
export type ConnectionType = 'business' | 'work' | 'personal';

export const CONNECTION_OPTIONS: Array<{
  value: ConnectionType;
  label: string;
}> = [
  { value: 'business', label: 'Business' },
  { value: 'work', label: 'Work' },
  { value: 'personal', label: 'Personal interests' },
];

export const INDUSTRY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'technology', label: 'Technology' },
  { value: 'finance', label: 'Finance' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'education', label: 'Education' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'retail', label: 'Retail' },
  { value: 'other', label: 'Other' },
];

export const REPORT_REASONS: string[] = [
  'Spam, malware, or phishing',
  'Impersonation of a business',
  'Other',
];

export interface ContactInquiryRecord {
  id: string;
  surface: ContactSurface;
  full_name: string;
  email: string;
  location: string;
  connection_type: ConnectionType;
  industry: string | null;
  business_phone: string | null;
  job_role: string | null;
  company_phone: string | null;
  inquiry_details: string;
  project_context: string;
  previous_contact_person: string;
  status: 'new' | 'reviewing' | 'resolved';
  created_at: string;
}

export interface ContactReportRecord {
  id: string;
  surface: ContactSurface;
  reason: string;
  details: string;
  status: 'open' | 'reviewed' | 'dismissed';
  created_at: string;
}