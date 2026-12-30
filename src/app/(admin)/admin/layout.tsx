import LogoutButton from '@/components/logout-button'
import Link from 'next/link'
import AdminSearchBox from '../admin-search-box'

const navItems = [
  { label: 'Pricing', href: '/admin/pricing' },
  { label: 'Quotes', href: '/admin/quotes' },
  { label: 'Projects', href: '/admin/projects' },
  { label: 'Invoices', href: '/admin/invoices' },
  { label: 'Support', href: '/admin/support' },
  { label: 'Clients', href: '/admin/clients' },
  { label: 'Credentials', href: '/admin/credentials' },
  { label: 'Assets', href: '/admin/assets' },
  { label: 'Product News', href: '/admin/product-news' },
  { label: 'Company News', href: '/admin/company-news' },
  { label: 'Learn', href: '/admin/learn' },
  { label: 'Research Papers', href: '/admin/research' },
  { label: 'Events', href: '/admin/events' },
  { label: 'Case Studies', href: '/admin/case-studies' },
  { label: 'Glossary', href: '/admin/glossary' },
  { label: 'Changelog', href: '/admin/changelog' },
  { label: 'Careers', href: '/admin/careers' },
  { label: 'Developer Blog', href: '/admin/developer-blog' },
  { label: 'Developer Events', href: '/admin/developers/events' },
  { label: 'Statements', href: '/admin/statements' },
  { label: 'Capabilities', href: '/admin/capabilities' },
  { label: 'Contact', href: '/admin/contact' },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 border-r bg-gray-900 text-white">
        <div className="border-b border-gray-800 p-4 font-semibold">
          Admin Console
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
        <AdminSearchBox />
        <LogoutButton />
      </div>
        <main>{children}</main>
      </div>
    </div>
  )
}
