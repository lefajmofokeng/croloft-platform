export type CareerFieldType = 'input' | 'radio' | 'dropdown' | 'file';

export interface CareerDetailSection {
  id: string;
  heading: string;
  items: string[];
}

export interface CareerFormField {
  id: string;
  label: string;
  type: CareerFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  accept?: string;
}

export interface CareerJob {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  summary: string;
  about_role: string;
  requirements: string[];
  detail_sections: CareerDetailSection[];
  application_fields: CareerFormField[];
  apply_from: string | null;  // YYYY-MM-DD
  apply_until: string | null; // YYYY-MM-DD
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export function isApplicationWindowOpen(
  applyFrom: string | null,
  applyUntil: string | null
): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (applyFrom && today < applyFrom) return false;
  if (applyUntil && today > applyUntil) return false;
  return true;
}

export interface JobApplicationRecord {
  id: string;
  job_id: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string | null;
  answers: Record<string, string>;
  uploaded_files: Array<{
    field_id: string;
    label: string;
    path: string;
    name: string;
  }>;
  status: ApplicationStatus;
  created_at: string;
}

export const CAREER_DEPARTMENTS = [
  'Engineering',
  'IT Operations',
  'Product Management & Design',
  'Security',
  'Data Analytics',
  'Marketing',
  'Customer Care',
  'Corporate',
] as const;

export const DEFAULT_APPLICATION_FIELDS: CareerFormField[] = [
  {
    id: 'linkedin_url',
    label: 'LinkedIn Profile URL',
    type: 'input',
    required: true,
    placeholder: 'https://linkedin.com/in/...',
  },
  {
    id: 'work_authorization',
    label: 'Are you legally authorized to work in South Africa?',
    type: 'radio',
    required: true,
    options: ['Yes', 'No'],
  },
  {
    id: 'experience_band',
    label: 'Years of Experience',
    type: 'dropdown',
    required: true,
    options: ['0-1 years', '1-3 years', '3-5 years', '5-8 years', '8+ years'],
  },
  {
    id: 'resume_cv',
    label: 'Resume / CV (PDF, DOC, DOCX)',
    type: 'file',
    required: true,
    accept: '.pdf,.doc,.docx',
  },
  {
    id: 'id_document',
    label: 'ID Document / Passport',
    type: 'file',
    required: false,
    accept: '.pdf,.jpg,.jpeg,.png',
  },
];

export const VISION_PILLARS = [
  {
    title: 'Think Clearly',
    paragraphs: [
      'Clarity of thought is the bedrock of our approach. We dissect complex systems into fundamentals and communicate without ambiguity.',
      'Before shipping, we weigh second-order consequences so architecture and product decisions stay durable.',
    ],
  },
  {
    title: 'Be Resourceful',
    paragraphs: [
      'We achieve high leverage with focused tooling, turning constraints into cleaner engineering rather than bloated abstractions.',
    ],
  },
  {
    title: 'Embrace Agility',
    paragraphs: [
      'We iterate fast on real user feedback while keeping core contracts and security boundaries disciplined.',
    ],
  },
  {
    title: 'Scale Responsibly',
    paragraphs: [
      'Every platform is designed for predictable growth, clear ownership, and operational reliability.',
    ],
  },
  {
    title: 'Foster Collaboration',
    paragraphs: [
      'Designers, engineers, and operators share context openly so the best technical idea wins.',
    ],
  },
  {
    title: 'Deliver Excellence',
    paragraphs: [
      'Manual review, high-contrast craft, and verifiable outcomes matter more than vanity metrics.',
    ],
  },
] as const;

export function slugifyJobTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function splitLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

export type ApplicationStatus =
  | 'new'
  | 'reviewing'
  | 'shortlisted'
  | 'interview'
  | 'accepted'
  | 'rejected';

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  at: string;
  note?: string;
}

export interface JobApplicationRecord {
  id: string;
  job_id: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string | null;
  answers: Record<string, string>;
  uploaded_files: Array<{
    field_id: string;
    label: string;
    path: string;
    name: string;
  }>;
  status: ApplicationStatus;
  reviewer_notes: string;
  status_history: StatusHistoryEntry[];
  created_at: string;
  updated_at: string;
}

export const APPLICATION_STATUSES: Array<{
  value: ApplicationStatus;
  label: string;
}> = [
  { value: 'new', label: 'New' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'interview', label: 'Interview' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
];