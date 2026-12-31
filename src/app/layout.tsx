import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { LanguageProvider } from '@/components/navbar/language-provider';
import { isLocaleCode, type LocaleCode } from '@/lib/i18n';
'@/styles/circular-product-mix.css'

export const metadata: Metadata = {
  title: 'Croloft',
  description: 'Software engineering, IT infrastructure, and digital platforms.',
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get('NEXT_LOCALE')?.value;
  const initialLocale: LocaleCode = isLocaleCode(rawLocale) ? rawLocale : 'en';

  return (
    <html
      lang={initialLocale}
      dir={initialLocale === 'ar' ? 'rtl' : 'ltr'}
      suppressHydrationWarning
    >
      <body
        style={{
          margin: 0,
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontFamily: "'Circular Std', 'Inter', system-ui, -apple-system, sans-serif",
        }}
      >
        <LanguageProvider initialLocale={initialLocale}>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}