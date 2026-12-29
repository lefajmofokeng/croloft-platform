export type CapabilityAudience = 'public' | 'console' | 'developer' | 'all';

export type CapabilitySectionKey =
  | 'how_we_do_it'
  | 'who_is_it_for'
  | 'custom';

export interface CapabilitySection {
  id: string;
  key: CapabilitySectionKey;
  title: string;
  description: string;
}

export interface CapabilityFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CapabilityRecord {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  audience: CapabilityAudience;
  sections: CapabilitySection[];
  faqs: CapabilityFaqItem[];
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const CAPABILITY_AUDIENCES: Array<{
  value: CapabilityAudience;
  label: string;
}> = [
  { value: 'all', label: 'All Surfaces (Public, Client, Developers)' },
  { value: 'public', label: 'Public Website Only' },
  { value: 'console', label: 'Client Console Only' },
  { value: 'developer', label: 'Developer Console Only' },
];

export const PRESET_CAPABILITY_SECTIONS: Array<{
  key: Exclude<CapabilitySectionKey, 'custom'>;
  title: string;
  placeholder: string;
}> = [
  {
    key: 'how_we_do_it',
    title: 'How we do it',
    placeholder: 'Explain your architecture, delivery process, and tooling...',
  },
  {
    key: 'who_is_it_for',
    title: 'Who is it for',
    placeholder: 'Describe the teams, businesses, or institutions that benefit...',
  },
];

export function slugifyCapabilityTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}