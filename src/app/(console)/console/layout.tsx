import LogoutButton from '@/components/logout-button'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import PortalSearchBox from '../console-search-box'
import { ConsoleHeaderNotifications } from '@/components/console/console-header-notifications'

const navItems = [
  { label: 'Dashboard', href: '/console' },
  { label: 'Projects', href: '/console/projects' },
  { label: 'Get a Quote', href: '/console/pricing' },
  { label: 'Quotes', href: '/console/quotes' },
  { label: 'Invoices', href: '/console/invoices' },
  { label: 'Statement', href: '/console/statement' },
  { label: 'Credentials', href: '/console/credentials' },
  { label: 'Product News', href: '/console/product-news' },
  { label: 'Company News', href: '/console/company-news' },
  { label: 'Learn', href: '/console/learn' },
  { label: 'Research Papers', href: '/console/research' },
  { label: 'Events', href: '/console/events' },
  { label: 'Case Studies', href: '/console/case-studies' },
  { label: 'Glossary', href: '/console/glossary' },
  { label: 'Careers', href: '/console/careers' },
  { label: 'Changelog', href: '/console/changelog' },
  { label: 'Equipment', href: '/console/assets' },
  { label: 'Support', href: '/console/support' },
  { label: 'Contact', href: '/console/contact' },
]

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user!.id)
    .single()

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 border-r bg-gray-900 text-white">
        <div className="border-b border-gray-800 p-4 font-semibold">
          Client Console
        </div>
        <nav className="p-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded px-3 py-2 text-sm hover:bg-gray-800"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        <div className="flex items-center justify-between border-b p-4">
          <PortalSearchBox />
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {profile?.full_name || profile?.email}
            </span>
            <ConsoleHeaderNotifications/>
            <LogoutButton />
          </div>
        </div>
        <main>{children}</main>
      </div>
    </div>
  )
}