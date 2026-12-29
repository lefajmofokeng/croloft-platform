import Link from 'next/link';
import LogoutButton from '@/components/logout-button';
import { requireConsoleSession } from '@/lib/console-auth';
import './developers.css';

const devNav = [
  { label: 'Overview', href: '/developers' },
  { label: 'Changelog', href: '/developers/changelog' },
  { label: 'Events', href: '/developers/events' },
  { label: 'Developer Blog', href: '/developers/blog' },
  { label: 'Capabilities', href: '/developers/capabilities' },
  { label: 'Support', href: '/developers/support' },
];

export default async function DevelopersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireConsoleSession();

  return (
    <div className="clx-dev-shell">
      <aside className="clx-dev-sidebar">
        <div className="clx-dev-brand">
          Developer Console
          <span>Shared Client Auth</span>
        </div>
        <nav className="clx-dev-nav" aria-label="Developer navigation">
          {devNav.map((item) => (
            <Link key={item.href} href={item.href} className="clx-dev-nav-link">
              {item.label}
            </Link>
          ))}
          <div className="clx-dev-nav-divider" />
          <Link href="/console" className="clx-dev-nav-link">
            ← Client Console
          </Link>
        </nav>
      </aside>

      <div className="clx-dev-main-wrap">
        <header className="clx-dev-topbar">
          <strong>/developers</strong>
          <div className="clx-dev-user">
            <span>{session.fullName || session.email}</span>
            <LogoutButton />
          </div>
        </header>
        <div className="clx-dev-content">{children}</div>
      </div>
    </div>
  );
}