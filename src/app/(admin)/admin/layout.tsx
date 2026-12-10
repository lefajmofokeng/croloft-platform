'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import LogoutButton from '@/components/logout-button'
import AdminSearchBox from '../admin-search-box'

const navGroups = [
  {
    title: 'Commerce & Quotes',
    items: [
      { label: 'Pricing', href: '/admin/pricing' },
      { label: 'Quotes', href: '/admin/quotes' },
      { label: 'Combined Quotes', href: '/admin/combined-quotes' },
      { label: 'Invoices', href: '/admin/invoices' },
    ],
  },
  {
    title: 'Delivery & Clients',
    items: [
      { label: 'Projects', href: '/admin/projects' },
      { label: 'Clients', href: '/admin/clients' },
      { label: 'Support', href: '/admin/support' },
    ],
  },
  {
    title: 'System & Vault',
    items: [
      { label: 'Credentials', href: '/admin/credentials' },
      { label: 'Assets', href: '/admin/assets' },
    ],
  },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActiveRoute = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#080d1b] text-slate-200">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <Link
            href="/admin/projects"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 text-white focus:outline-none"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0091ff]" />
            <span className="text-sm font-semibold tracking-tight">
              Admin Console
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800/70 hover:text-white lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav aria-label="Admin navigation" className="space-y-6 px-3 py-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.title}
              </div>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActiveRoute(item.href)
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#0091ff]/15 text-[#4db2ff] ring-1 ring-inset ring-[#0091ff]/35'
                            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#0091ff]" />
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-800/80 px-5 py-3.5 text-xs text-slate-400">
        Operations &amp; Billing Workspace
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#f6f7f9] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-800/80 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-slate-800/80 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              ☰
            </button>
            <div className="w-full max-w-md">
              <AdminSearchBox />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <LogoutButton />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}