'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LOCALE_OPTIONS } from '@/lib/i18n';
import { useLanguage } from './language-provider';
import type { SearchResultItem } from '@/lib/global-search';
import './site-navbar.css';

interface NavLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

interface NavGroup {
  heading: string;
  links: NavLinkItem[];
}

interface NavMenu {
  id: string;
  i18nKey: string;
  fallback: string;
  groups: NavGroup[];
}

const NAV_MENUS: NavMenu[] = [
  {
    id: 'businesses',
    i18nKey: 'nav-businesses',
    fallback: 'Businesses',
    groups: [
      {
        heading: 'Level Up',
        links: [
          { label: 'Startups', href: '/startups' },
          { label: 'Professional', href: '/professional' },
          { label: 'Enterprise', href: '/enterprise' },
          { label: 'Schedule a Demo', href: '/demo' },
        ],
      },
      {
        heading: 'Compare & Save',
        links: [
          { label: 'Configure', href: '/calculator' },
          { label: 'Projects', href: '/projects' },
          { label: 'Products', href: '/products' },
        ],
      },
      {
        heading: 'Support',
        links: [
          { label: 'Contact Support', href: '/support' },
          { label: 'Contact Sales', href: '/contact-sales' },
          { label: 'Learn', href: '/learn' },
          { label: 'Developers', href: '/developers' },
        ],
      },
    ],
  },
  {
    id: 'individuals',
    i18nKey: 'nav-individuals',
    fallback: 'Individuals',
    groups: [
      {
        heading: 'Individuals',
        links: [
          { label: 'Affiliate Program', href: '/affiliates' },
          { label: 'Create account', href: '/register' },
          { label: 'Level Up Program', href: '/level-up' },
        ],
      },
      {
        heading: 'Developers',
        links: [
          { label: 'Developer Console', href: '/developers' },
          { label: 'Developer Blog', href: '/developer-blog' },
          { label: 'Changelog', href: '/changelog' },
          { label: 'Developer Support', href: '/developers/support' },
        ],
      },
    ],
  },
  {
    id: 'solutions',
    i18nKey: 'nav-solutions',
    fallback: 'Solutions',
    groups: [
      {
        heading: 'Software Development',
        links: [
          { label: 'AI & Automation', href: '/ai' },
          { label: 'Web & App Development', href: '/web-applications' },
          { label: 'Blockchain & Web3', href: '/blockchain-and-web3' },
          { label: 'Databases', href: '/database-engineering' },
        ],
      },
      {
        heading: 'IT Infrastructure',
        links: [
          { label: 'Managed IT & Support', href: '/managed-it-services' },
          { label: 'Cybersecurity', href: '/cybersecurity' },
          { label: 'Cloud Services', href: '/cloud-infrastructure' },
        ],
      },
      {
        heading: 'Marketing & Creative',
        links: [
          { label: 'Digital Marketing', href: '/digital-marketing' },
          { label: 'Graphic Design', href: '/graphic-design' },
          { label: 'Content Management', href: '/content-management' },
        ],
      },
      {
        heading: 'Explore',
        links: [
          { label: 'Capabilities', href: '/capabilities' },
          { label: 'Case Studies', href: '/case-studies' },
          { label: 'Research Papers', href: '/research' },
        ],
      },
    ],
  },
  {
    id: 'discover',
    i18nKey: 'nav-discover',
    fallback: 'Discover',
    groups: [
      {
        heading: 'Croloft',
        links: [
          { label: 'About Us', href: '/about' },
          { label: 'Roadmap', href: '/roadmap' },
          { label: 'Careers', href: '/careers' },
          { label: 'Company News', href: '/company-news' },
        ],
      },
      {
        heading: 'Connect',
        links: [
          { label: 'X', href: 'https://x.com/croloftofficial', external: true },
          { label: 'YouTube', href: 'https://youtube.com/croloftofficial', external: true },
          { label: 'Help Center', href: '/help-center' },
        ],
      },
    ],
  },
];

const QUICK_LINKS: NavLinkItem[] = [
  { label: 'Configure Architecture', href: '/calculator' },
  { label: 'Developer Blog', href: '/developer-blog' },
  { label: 'Changelog', href: '/changelog' },
  { label: 'Case Studies', href: '/case-studies' },
  { label: 'Careers', href: '/careers' },
];

export function SiteNavbar() {
  const { locale, setLocale, t } = useLanguage();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [dotsOpen, setDotsOpen] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // `/` keyboard shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setDotsOpen(false);
        setLangModalOpen(false);
        setMobileSearchOpen(false);
        setMobileMenuOpen(false);
        return;
      }
      if (e.key === '/') {
        const tag = document.activeElement?.tagName ?? '';
        if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
          e.preventDefault();
          if (window.innerWidth > 1024) {
            setActiveMenu('search');
            setTimeout(() => searchInputRef.current?.focus(), 40);
          } else {
            setMobileSearchOpen(true);
            setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Debounced, abortable realtime search
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setSearchLoading(true);

      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(q)}&limit=10`,
          { signal: controller.signal, cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { items?: SearchResultItem[] };
        setSearchResults(Array.isArray(data.items) ? data.items : []);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchResults([]);
        }
      } finally {
        setSearchLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const filteredLocales = LOCALE_OPTIONS.filter((l) => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      l.label.toLowerCase().includes(q) ||
      l.region.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  const currentNav = NAV_MENUS.find((m) => m.id === activeMenu);

  const renderSearchBody = (closeFn: () => void) => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      return (
        <div className="clx-nav-group" style={{ marginTop: 18 }}>
          <h3>{t('search-quick-links', 'Quick Links')}</h3>
          <ul>
            {QUICK_LINKS.map((ql) => (
              <li key={ql.href}>
                <Link href={ql.href} onClick={closeFn}>
                  {ql.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    if (searchLoading && searchResults.length === 0) {
      return (
        <p style={{ color: '#a0a9be', fontSize: 14, marginTop: 16 }}>
          Searching...
        </p>
      );
    }

    if (searchResults.length === 0) {
      return (
        <p style={{ color: '#a0a9be', fontSize: 14, marginTop: 16 }}>
          {t('search-no-records', 'No matching results found.')}
        </p>
      );
    }

    return (
      <>
        <div className="clx-nav-search-results">
          {searchResults.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="clx-nav-result-row"
              onClick={closeFn}
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="clx-nav-result-thumb"
                />
              ) : (
                <div className="clx-nav-result-thumb" aria-hidden="true" />
              )}
              <div>
                <div className="clx-nav-result-meta">
                  <span className="clx-nav-result-badge">{item.type}</span>
                  <span className="clx-nav-result-cat">{item.category}</span>
                </div>
                <h4 className="clx-nav-result-title">{item.title}</h4>
                {item.excerpt && (
                  <p className="clx-nav-result-excerpt">{item.excerpt}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
        <Link
          href={`/search?q=${encodeURIComponent(trimmed)}`}
          className="clx-nav-show-all-btn"
          onClick={closeFn}
        >
          {t('search-show-all', 'Show all results')} →
        </Link>
      </>
    );
  };

  return (
    <div
      className="clx-nav-wrapper"
      onMouseLeave={() => {
        if (activeMenu && activeMenu !== 'search') setActiveMenu(null);
      }}
    >
      <header className="clx-nav-header">
        <div className="clx-nav-container">
          <Link href="/" className="clx-nav-logo">
            <span>Croloft</span>
          </Link>

          <nav className="clx-nav-main" aria-label="Main navigation">
            <ul className="clx-nav-list">
              {NAV_MENUS.map((menu) => (
                <li key={menu.id}>
                  <button
                    type="button"
                    className={`clx-nav-link ${activeMenu === menu.id ? 'active' : ''}`}
                    onMouseEnter={() => setActiveMenu(menu.id)}
                    onClick={() =>
                      setActiveMenu(activeMenu === menu.id ? null : menu.id)
                    }
                  >
                    {t(menu.i18nKey, menu.fallback)}
                  </button>
                </li>
              ))}
            </ul>

            <div className="clx-nav-actions">
              <button
                type="button"
                className={`clx-nav-search-pill ${activeMenu === 'search' ? 'active' : ''}`}
                aria-label="Open search"
                onClick={() => {
                  const next = activeMenu === 'search' ? null : 'search';
                  setActiveMenu(next);
                  if (next) setTimeout(() => searchInputRef.current?.focus(), 40);
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <kbd className="clx-nav-search-kbd">/</kbd>
              </button>

              <Link href="/login" className="clx-nav-btn-secondary">
                {t('btn-login', 'Sign In')}
              </Link>
              <Link href="/calculator" className="clx-nav-btn-primary">
                {t('btn-pricing', 'Get Pricing')}
              </Link>

              <button
                type="button"
                className="clx-nav-icon-btn"
                aria-label={t('lang-select-title', 'Language and Region')}
                onClick={() => {
                  setActiveMenu(null);
                  setDotsOpen(false);
                  setLangModalOpen(true);
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className={`clx-nav-icon-btn ${dotsOpen ? 'active' : ''}`}
                  aria-label="More options"
                  onClick={() => setDotsOpen((prev) => !prev)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="5" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="12" cy="19" r="2" />
                  </svg>
                </button>
                {dotsOpen && (
                  <div className="clx-nav-popover">
                    <Link href="/contact-sales" onClick={() => setDotsOpen(false)}>Contact sales</Link>
                    <Link href="/developers" onClick={() => setDotsOpen(false)}>Builders hub</Link>
                    <Link href="/affiliates" onClick={() => setDotsOpen(false)}>Affiliate program</Link>
                    <Link href="/help-center" onClick={() => setDotsOpen(false)}>Help center</Link>
                  </div>
                )}
              </div>
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="clx-nav-mobile-controls">
            <button
              type="button"
              className="clx-nav-icon-btn"
              aria-label="Open search"
              onClick={() => {
                setMobileSearchOpen(true);
                setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
            <Link href="/login" className="clx-nav-btn-secondary">
              {t('btn-login', 'Sign In')}
            </Link>
            <button
              type="button"
              className="clx-nav-icon-btn"
              aria-label="Toggle menu"
              onClick={() => setMobileMenuOpen((p) => !p)}
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Megamenu / Search Panel */}
      {activeMenu && (
        <div className="clx-nav-megamenu">
          <div className="clx-nav-megamenu-inner">
            {activeMenu === 'search' ? (
              <div className="clx-nav-search-panel">
                <input
                  ref={searchInputRef}
                  type="search"
                  className="clx-nav-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(
                    'search-placeholder',
                    'Search products, news, research, articles...'
                  )}
                />
                {renderSearchBody(() => setActiveMenu(null))}
              </div>
            ) : (
              currentNav && (
                <div
                  className={`clx-nav-mega-grid clx-nav-mega-cols-${currentNav.groups.length}`}
                >
                  {currentNav.groups.map((group) => (
                    <div key={group.heading} className="clx-nav-group">
                      <h3>{group.heading}</h3>
                      <ul>
                        {group.links.map((link) =>
                          link.external ? (
                            <li key={link.href}>
                              <a
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setActiveMenu(null)}
                              >
                                {link.label} ↗
                              </a>
                            </li>
                          ) : (
                            <li key={link.href}>
                              <Link
                                href={link.href}
                                onClick={() => setActiveMenu(null)}
                              >
                                {link.label}
                              </Link>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && (
        <div className="clx-nav-mobile-overlay">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button
              type="button"
              className="clx-nav-icon-btn"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
            >
              ✕
            </button>
          </div>
          <input
            ref={mobileSearchInputRef}
            type="search"
            className="clx-nav-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(
              'search-placeholder',
              'Search products, news, research, articles...'
            )}
          />
          {renderSearchBody(() => setMobileSearchOpen(false))}
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="clx-nav-mobile-overlay" style={{ top: 55 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {NAV_MENUS.map((menu) => (
              <div key={menu.id} className="clx-nav-group">
                <h3>{t(menu.i18nKey, menu.fallback)}</h3>
                <ul>
                  {menu.groups
                    .flatMap((g) => g.links)
                    .map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
            <button
              type="button"
              className="clx-nav-show-all-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                setLangModalOpen(true);
              }}
            >
              {t('lang-label', 'Language')}: {locale.toUpperCase()}
            </button>
          </div>
        </div>
      )}

      {/* Language Modal */}
      {langModalOpen && (
        <div
          className="clx-nav-modal-backdrop"
          onClick={() => setLangModalOpen(false)}
        >
          <div
            className="clx-nav-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="clx-nav-modal-head">
              <h3>{t('lang-select-title', 'Language and Region')}</h3>
              <button
                type="button"
                className="clx-nav-icon-btn"
                onClick={() => setLangModalOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <input
              type="search"
              className="clx-nav-lang-search"
              value={langQuery}
              onChange={(e) => setLangQuery(e.target.value)}
              placeholder={t('lang-search-placeholder', 'Search languages...')}
            />
            <div className="clx-nav-lang-list">
              {filteredLocales.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  className={`clx-nav-lang-row ${opt.code === locale ? 'active' : ''}`}
                  onClick={() => {
                    setLocale(opt.code);
                    setLangModalOpen(false);
                  }}
                >
                  <span className="clx-nav-lang-title">{opt.label}</span>
                  <span className="clx-nav-lang-region">{opt.region}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}