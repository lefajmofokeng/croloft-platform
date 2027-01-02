import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import './globals.css';
import '@/styles/circular-product-mix.css';
import { LanguageProvider } from '@/components/navbar/language-provider';
import { isLocaleCode, type LocaleCode } from '@/lib/i18n';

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
      <body className="m-0">
        <LanguageProvider initialLocale={initialLocale}>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}