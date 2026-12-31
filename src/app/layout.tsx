import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { LanguageProvider } from '@/components/navbar/language-provider';
import { SiteNavbar } from '@/components/navbar/site-navbar';
import { isLocaleCode, type LocaleCode } from '@/lib/i18n';

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get('NEXT_LOCALE')?.value;
  const initialLocale: LocaleCode = isLocaleCode(rawLocale) ? rawLocale : 'en';

  return (
    <LanguageProvider initialLocale={initialLocale}>
      <SiteNavbar />
      <div style={{ paddingTop: 55 }}>{children}</div>
    </LanguageProvider>
  );
}