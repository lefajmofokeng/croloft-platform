// src/components/navbar/site-navbar.tsx
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
  tagline?: string;
  icon?: string;
  mobileBtn?: string;
  mobileBtnHref?: string;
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
        tagline: 'Flexible pricing for every team',
        icon: '/images/thumbnails/04 (2).png',
        links: [
          { label: 'Startups', href: '/startups' },
          { label: 'Professional', href: '/professional' },
          { label: 'Enterprise', href: '/enterprise' },
          { label: 'Marketplace', href: '/store', external: true },
          { label: 'Schedule a Demo', href: '/demo' },
        ],
      },
      {
        heading: 'Compare & Save',
        links: [
          { label: 'Configure', href: '/calculator' },
          { label: 'Annual vs Monthly', href: '/billing' },
          { label: 'Architecture & Scopes', href: '/price' },
          { label: 'Save', href: '/save' },
          { label: 'Deals', href: '/sitemap' },
          { label: 'Projects', href: '/projects' },
          { label: 'Products', href: '/products' },
        ],
      },
      {
        heading: 'Support',
        links: [
          { label: 'Contact Support', href: '/support' },
          { label: 'FAQs', href: '/faqs' },
          { label: 'Contact Sales', href: '/contact-sales' },
          { label: 'Learn', href: '/learn' },
          { label: 'Developers', href: '/developers' },
          { label: 'Podcasts', href: '/podcasts' },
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
          { label: 'Affiliate Program', href: '/affiliates', external: true },
          { label: 'Content Creator Program', href: '/content-creator', external: true },
          { label: 'Create account', href: '/register' },
          { label: 'Shopping', href: '/store' },
          { label: 'Tech', href: '/tech' },
          { label: 'Level Up Program', href: '/level-up' },
          { label: 'Dev', href: '/proof' },
        ],
      },
      {
        heading: 'Developers',
        links: [
          { label: 'Builders Hub', href: '/developers', external: true },
          { label: 'Developer Center', href: '/developer-center' },
          { label: 'Developer Blog', href: '/developer-blog' },
          { label: 'Docs', href: '/docs', external: true },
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
        tagline: 'Custom apps & platforms',
        icon: '/images/thumbnails/05.png',
        mobileBtn: 'Learn more',
        mobileBtnHref: '/software-development',
        links: [
          { label: 'Artificial Intelligence & Automation', href: '/ai' },
          { label: 'Web & App Development', href: '/web-applications' },
          { label: 'Blockchain', href: '/blockchain-and-web3' },
          { label: 'Databases', href: '/database-engineering' },
          { label: 'Data Science', href: '/data-science' },
          { label: 'DevOps', href: '/devops' },
        ],
      },
      {
        heading: 'IT Services & Infrastructure',
        tagline: 'Reliable systems & support',
        icon: '/images/thumbnails/05.png',
        mobileBtn: 'Learn more',
        mobileBtnHref: '/it-services-infrastructure',
        links: [
          { label: 'Managed IT Infrastructure & Support', href: '/managed-it-services' },
          { label: 'IT Consulting', href: '/it-consulting' },
          { label: 'Networking', href: '/networking' },
          { label: 'Cybersecurity', href: '/cybersecurity' },
          { label: 'Cloud Services', href: '/cloud-infrastructure' },
          { label: 'Data Center & Storage', href: '/data-center' },
        ],
      },
      {
        heading: 'Advertising & Marketing',
        tagline: 'Creative content & design',
        icon: '/images/thumbnails/04 (2).png',
        mobileBtn: 'Learn more',
        mobileBtnHref: '/advertising-marketing',
        links: [
          { label: 'Advertising', href: '/advertising' },
          { label: 'Digital Marketing', href: '/digital-marketing' },
          { label: 'Graphic Design', href: '/graphic-design' },
          { label: 'Media Services', href: '/media-services' },
          { label: 'Content Management', href: '/content-management' },
        ],
      },
      {
        heading: 'Explore',
        links: [
          { label: 'Capabilities & features', href: '/capabilities' },
          { label: "What's new", href: '/whats-new' },
          { label: 'Products', href: '/products' },
          { label: 'Case Studies', href: '/case-studies' },
          { label: 'Tooling', href: '/tooling' },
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
          { label: 'CEO', href: '/leadership' },
          { label: 'Careers', href: '/careers' },
          { label: 'Partners', href: '/partners' },
          { label: 'Facilities', href: '/facilities' },
          { label: 'Licenses & Registrations', href: '/licenses-and-registrations' },
        ],
      },
      {
        heading: 'Connect',
        links: [
          { label: 'X', href: 'https://x.com/croloftofficial', external: true },
          { label: 'Company News', href: '/company-news' },
          { label: 'YouTube', href: 'https://youtube.com/croloftofficial', external: true },
          { label: 'Facebook', href: 'https://facebook.com/croloftofficial', external: true },
          { label: 'Instagram', href: 'https://instagram.com/croloftofficial', external: true },
        ],
      },
      {
        heading: 'Contact',
        links: [
          { label: 'Contact Us', href: 'https://x.com/croloftofficial', external: true },
          { label: 'Help Center', href: '/help-center' },
        ],
      },
    ],
  },
];

const QUICK_LINKS: NavLinkItem[] = [
  { label: 'Configure Architecture', href: '/calculator' },
  { label: 'System Roadmap', href: '/roadmap' },
  { label: 'Active Innovations', href: '/innovations' },
  { label: 'Cybersecurity Guard', href: '/cybersecurity' },
  { label: 'Open Source Repos', href: '/portfolio' },
];

const THREE_DOT_LINKS: NavLinkItem[] = [
  { label: 'Contact sales', href: '/contact-sales' },
  { label: 'Builders hub', href: '/developers' },
  { label: 'Affiliate program', href: '/affiliates' },
  { label: 'Help center', href: '/help-center' },
];

function ExternalArrowIcon() {
  return (
    <span className="clx-nav-ext-icon" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path
          d="M10 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20H18C19.1046 20 20 19.1046 20 18V14M14 4H20M20 4V10M20 4L12 12"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SearchIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function CloseIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function DotsIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="5" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="19" r="2" />
    </svg>
  );
}

export function SiteNavbar() {
  const { locale, setLocale, t } = useLanguage();

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [gridOffset, setGridOffset] = useState<number>(0);

  const [profileOpen, setProfileOpen] = useState(false);
  const [dotsOpen, setDotsOpen] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubpanelId, setMobileSubpanelId] = useState<string | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileDotsOpen, setMobileDotsOpen] = useState(false);
  const [mobileLangQuery, setMobileLangQuery] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const firstNavLinkRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isDesktopSearchOpen = activeMenu === 'search';

  const computeGridOffset = useCallback(() => {
    if (!wrapperRef.current || !firstNavLinkRef.current) return;
    const wrapperRect = wrapperRef.current.getBoundingClientRect();
    const anchorRect = firstNavLinkRef.current.getBoundingClientRect();
    setGridOffset(Math.max(0, Math.round(anchorRect.left - wrapperRect.left)));
  }, []);

  const openDesktopMenu = useCallback(
    (menuId: string) => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      computeGridOffset();
      setProfileOpen(false);
      setDotsOpen(false);
      setActiveMenu(menuId);
      if (menuId === 'search') {
        setTimeout(() => searchInputRef.current?.focus(), 40);
      }
    },
    [computeGridOffset]
  );

  const scheduleDesktopClose = useCallback(() => {
    if (isDesktopSearchOpen) return;
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      if (document.activeElement === searchInputRef.current) return;
      setActiveMenu(null);
    }, 150);
  }, [isDesktopSearchOpen]);

  const cancelDesktopClose = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  const closeDesktopSearch = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    abortRef.current?.abort();
    setActiveMenu(null);
    setSearchQuery('');
    setSearchResults([]);
    setSearchLoading(false);
  }, []);

  const closeAllOverlays = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    abortRef.current?.abort();
    setActiveMenu(null);
    setProfileOpen(false);
    setDotsOpen(false);
    setLangModalOpen(false);
    setMobileMenuOpen(false);
    setMobileSubpanelId(null);
    setMobileSearchOpen(false);
    setMobileDotsOpen(false);
  }, []);

  useEffect(() => {
    computeGridOffset();
    const onResize = () => {
      computeGridOffset();
      if (window.innerWidth > 1024) {
        setMobileMenuOpen(false);
        setMobileSubpanelId(null);
        setMobileSearchOpen(false);
        setMobileDotsOpen(false);
      } else {
        setDotsOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [computeGridOffset]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllOverlays();
        return;
      }
      if (e.key === '/') {
        const active = document.activeElement;
        const isFormField =
          active &&
          (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) ||
            (active as HTMLElement).isContentEditable);
        if (
          !isFormField &&
          active !== searchInputRef.current &&
          active !== mobileSearchInputRef.current
        ) {
          e.preventDefault();
          if (window.innerWidth > 1024) {
            openDesktopMenu('search');
          } else {
            closeAllOverlays();
            setMobileSearchOpen(true);
            setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeAllOverlays, openDesktopMenu]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
        setDotsOpen(false);
        setMobileDotsOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    const lower = q.toLowerCase();
    const localMatches: SearchResultItem[] = [];
    for (const ql of QUICK_LINKS) {
      if (ql.label.toLowerCase().includes(lower)) {
        localMatches.push({
          id: `ql-${ql.href}`,
          type: 'Page',
          title: ql.label,
          excerpt: 'Quick navigation shortcut.',
          category: 'Navigation',
          href: ql.href,
          imageUrl: null,
          showImage: false,
        });
      }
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
        if (!res.ok) {
          setSearchResults(localMatches.slice(0, 10));
          return;
        }
        const data = (await res.json()) as { items?: SearchResultItem[] };
        const apiItems = Array.isArray(data.items) ? data.items : [];
        const seen = new Set(apiItems.map((i) => i.href));
        const merged = [
          ...apiItems,
          ...localMatches.filter((m) => !seen.has(m.href)),
        ];
        setSearchResults(merged.slice(0, 10));
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchResults(localMatches.slice(0, 10));
        }
      } finally {
        setSearchLoading(false);
      }
    }, 120);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const filterLocales = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCALE_OPTIONS;
    return LOCALE_OPTIONS.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  };

  const currentDesktopMenu = NAV_MENUS.find((m) => m.id === activeMenu);
  const currentMobileMenu = NAV_MENUS.find((m) => m.id === mobileSubpanelId);
  const currentLocaleObj =
    LOCALE_OPTIONS.find((l) => l.code === locale) ?? LOCALE_OPTIONS[0];

  const renderGroupCard = (group: NavGroup, isMobile: boolean) => (
    <div key={group.heading} className="clx-nav-group-card">
      {group.heading && (
        <h3>
          {group.icon && (
            <img
              src={group.icon}
              alt={`${group.heading} Icon`}
              className="clx-nav-group-img-icon"
            />
          )}
          <span className="clx-nav-group-text-container">
            {group.heading}
            {group.tagline && (
              <span className="clx-nav-group-tagline">{group.tagline}</span>
            )}
          </span>
        </h3>
      )}

      {isMobile && group.mobileBtn && (
        <Link
          href={group.mobileBtnHref || '#'}
          className="clx-nav-group-cta-btn"
          onClick={closeAllOverlays}
        >
          {group.mobileBtn}
        </Link>
      )}

      <ul className="clx-nav-mega-list">
        {group.links.map((link) => (
          <li key={`${group.heading}-${link.label}`}>
            {link.external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeAllOverlays}
              >
                <span className="clx-nav-mega-title">
                  {link.label}
                  <ExternalArrowIcon />
                </span>
              </a>
            ) : (
              <Link href={link.href} onClick={closeAllOverlays}>
                <span className="clx-nav-mega-title">{link.label}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  const renderSearchSummaryRail = (query: string, results: SearchResultItem[]) => {
    const typeCounts = new Map<string, number>();
    const categoryCounts = new Map<string, number>();

    for (const item of results) {
      typeCounts.set(item.type, (typeCounts.get(item.type) ?? 0) + 1);
      if (item.category) {
        categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1);
      }
    }

    const breakdown = Array.from(typeCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => `${count} ${type}`);

    const topCategories = Array.from(categoryCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([cat]) => cat);

    return (
      <aside className="clx-nav-summary-rail" aria-label="Result summary">
        <h4 className="clx-nav-summary-title">Result summary</h4>
        {results.length > 0 ? (
          <>
            <p className="clx-nav-summary-copy">
              Found {results.length} matching {results.length === 1 ? 'record' : 'records'} for &ldquo;{query}&rdquo;
              {breakdown.length > 0 ? ` across ${breakdown.join(', ')}.` : '.'}
            </p>
            {topCategories.length > 0 && (
              <div className="clx-nav-summary-facets">
                {topCategories.map((cat) => (
                  <span key={cat} className="clx-nav-summary-chip">
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="clx-nav-summary-copy">
            No live records matched &ldquo;{query}&rdquo;. Try a broader service, article, or changelog term.
          </p>
        )}
        <ul className="clx-nav-summary-links">
          {QUICK_LINKS.slice(0, 3).map((ql) => (
            <li key={ql.href}>
              <Link href={ql.href} onClick={closeAllOverlays}>
                {ql.label}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    );
  };

  const renderSearchContent = (isMobile: boolean) => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      return (
        <div className="clx-nav-search-quicklinks">
          <h3>{t('search-quick-links', 'Quick Links')}</h3>
          <ul className="clx-nav-mega-list">
            {QUICK_LINKS.map((ql) => (
              <li key={ql.href}>
                <Link href={ql.href} onClick={closeAllOverlays}>
                  <span className="clx-nav-mega-title">{ql.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    if (searchLoading && searchResults.length === 0) {
      return <p className="clx-nav-search-empty">Searching...</p>;
    }

    const listBlock =
      searchResults.length === 0 ? (
        <p className="clx-nav-search-empty">
          {t('search-no-records', 'No records found')}
        </p>
      ) : (
        <>
          <p className="clx-nav-search-heading">
            Results for &ldquo;{trimmed}&rdquo;
          </p>
          <div className="clx-nav-search-results">
            {searchResults.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="clx-nav-result-row"
                onClick={closeAllOverlays}
              >
                {item.showImage && item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="clx-nav-result-thumb"
                  />
                )}
                <div className="clx-nav-result-body">
                  <div className="clx-nav-result-meta">
                    <span className="clx-nav-result-type">{item.type}</span>
                    <span className="clx-nav-result-cat">{item.category}</span>
                  </div>
                  <div className="clx-nav-result-title">{item.title}</div>
                  {item.excerpt && (
                    <p className="clx-nav-result-excerpt">{item.excerpt}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
          {!isMobile && (
            <Link
              href={`/search?q=${encodeURIComponent(trimmed)}`}
              className="clx-nav-show-all"
              onClick={closeAllOverlays}
            >
              {t('search-show-all', 'Show all results')} →
            </Link>
          )}
        </>
      );

    if (isMobile) {
      return listBlock;
    }

    return (
      <div className="clx-nav-search-layout">
        <div>{listBlock}</div>
        {renderSearchSummaryRail(trimmed, searchResults)}
      </div>
    );
  };

  const renderProfileDropdown = (isMobileDrawer = false) => (
    <div
      className={`clx-nav-profile-dropdown ${
        profileOpen ? 'show' : ''
      } ${isMobileDrawer ? 'clx-nav-profile-mobile' : ''}`}
      onClick={(e) => e.stopPropagation()}
    >
      {!isMobileDrawer && (
        <button
          type="button"
          className="clx-nav-profile-close"
          aria-label="Close profile options"
          onClick={() => setProfileOpen(false)}
        >
          <CloseIcon size={16} />
        </button>
      )}
      <h4 className="clx-nav-profile-title">
        {t('profile-title', 'Croloft Profile')}
      </h4>
      <p className="clx-nav-profile-desc">
        {t(
          'profile-desc',
          'Your profile helps improve your interactions with select Croloft experiences.'
        )}
      </p>
      <div className="clx-nav-profile-actions">
        <Link
          href="/login"
          className="clx-nav-profile-btn-login"
          onClick={closeAllOverlays}
        >
          {t('btn-login', 'Sign In')}
        </Link>
        <Link
          href="/register"
          className="clx-nav-profile-btn-create"
          onClick={closeAllOverlays}
        >
          {t('profile-create', 'Sign Up')}
        </Link>
      </div>
    </div>
  );

  const subpanelTitle =
    mobileSubpanelId === 'language'
      ? t('lang-select-title', 'Language and Region')
      : currentMobileMenu
        ? t(currentMobileMenu.i18nKey, currentMobileMenu.fallback)
        : '';

  const isSubpanelHeaderOpen = mobileMenuOpen && Boolean(mobileSubpanelId);

  return (
    <div
      ref={wrapperRef}
      className={`clx-nav-wrapper ${activeMenu ? 'mega-menu-open' : ''} ${
        isDesktopSearchOpen ? 'search-open' : ''
      } ${mobileMenuOpen ? 'mobile-menu-open' : ''} ${
        isSubpanelHeaderOpen ? 'subpanel-header-open' : ''
      }`}
      onMouseLeave={scheduleDesktopClose}
    >
      <header className="clx-nav-header">
        <div className="clx-nav-container">
          {/* Brand Logo / Subpanel Back Header */}
          <div className="clx-nav-logo-container">
            <Link
              href="/"
              className="clx-nav-logo"
              onClick={closeAllOverlays}
            >
              <img src="/images/logo.png" alt="Croloft Logo" />
            </Link>

            <button
              type="button"
              className="clx-nav-back-btn"
              aria-label="Go back to menu"
              onClick={() => setMobileSubpanelId(null)}
            >
              <span className="clx-nav-back-arrow">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </span>
            </button>
            <span className="clx-nav-mobile-active-title">{subpanelTitle}</span>
          </div>

          {/* Desktop Search Close Button (shown only when search is open) */}
          <button
            type="button"
            className="clx-nav-desktop-search-close"
            aria-label="Close search"
            onClick={closeDesktopSearch}
          >
            <CloseIcon size={18} />
          </button>

          {/* Desktop Navigation & Actions */}
          <nav className="clx-nav-main" aria-label="Main navigation">
            <ul className="clx-nav-list">
              {NAV_MENUS.map((menu, idx) => (
                <li key={menu.id}>
                  <button
                    ref={idx === 0 ? firstNavLinkRef : undefined}
                    type="button"
                    className={`clx-nav-link ${
                      activeMenu === menu.id ? 'active' : ''
                    }`}
                    onMouseEnter={() => openDesktopMenu(menu.id)}
                    onClick={() =>
                      activeMenu === menu.id
                        ? setActiveMenu(null)
                        : openDesktopMenu(menu.id)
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
                className={`clx-nav-search-pill ${
                  activeMenu === 'search' ? 'active' : ''
                }`}
                aria-label="Open search engine"
                onClick={(e) => {
                  e.stopPropagation();
                  if (activeMenu === 'search') {
                    closeDesktopSearch();
                  } else {
                    openDesktopMenu('search');
                  }
                }}
              >
                <span className="clx-nav-search-icon">
                  <SearchIcon size={15} />
                </span>
                <kbd className="clx-nav-search-kbd">/</kbd>
              </button>

              <button
                type="button"
                className="clx-nav-btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(null);
                  setDotsOpen(false);
                  setProfileOpen((prev) => !prev);
                }}
              >
                {t('btn-login', 'Sign In')}
              </button>

              <Link href="/calculator" className="clx-nav-btn-primary">
                {t('btn-contact', 'Get Pricing')}
              </Link>

              <button
                type="button"
                className="clx-nav-circle-btn"
                aria-label={t('lang-select-title', 'Language and Region')}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(null);
                  setProfileOpen(false);
                  setDotsOpen(false);
                  setLangQuery('');
                  setLangModalOpen(true);
                }}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </button>

              <div className="clx-nav-dots-wrap">
                <button
                  type="button"
                  className={`clx-nav-circle-btn ${dotsOpen ? 'active' : ''}`}
                  aria-label="Open menu options"
                  aria-expanded={dotsOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenu(null);
                    setProfileOpen(false);
                    setDotsOpen((prev) => !prev);
                  }}
                >
                  <DotsIcon size={20} />
                </button>

                {dotsOpen && (
                  <div
                    className="clx-nav-dots-popover"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ul className="clx-nav-dots-list">
                      {THREE_DOT_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} onClick={closeAllOverlays}>
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {renderProfileDropdown(false)}
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="clx-nav-mobile-controls">
            <button
              type="button"
              className="clx-nav-mobile-search-btn"
              aria-label="Open fullscreen mobile search"
              onClick={(e) => {
                e.stopPropagation();
                closeAllOverlays();
                setMobileSearchOpen(true);
                setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
              }}
            >
              <SearchIcon size={18} />
            </button>

            <button
              type="button"
              className="clx-nav-mobile-login-btn"
              onClick={(e) => {
                e.stopPropagation();
                setMobileDotsOpen(false);
                setMobileSearchOpen(false);
                setMobileMenuOpen(true);
                setMobileSubpanelId(null);
                setProfileOpen(true);
              }}
            >
              {t('btn-login', 'Sign In')}
            </button>

            <button
              type="button"
              className={`clx-nav-mobile-dots-btn ${
                mobileDotsOpen ? 'active' : ''
              }`}
              aria-label="Open quick links drawer"
              aria-expanded={mobileDotsOpen}
              onClick={(e) => {
                e.stopPropagation();
                setMobileMenuOpen(false);
                setMobileSubpanelId(null);
                setMobileSearchOpen(false);
                setMobileDotsOpen((prev) => !prev);
              }}
            >
              <DotsIcon size={18} />
            </button>

            <button
              type="button"
              className="clx-nav-mobile-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileDotsOpen(false);
                setMobileSearchOpen(false);
                if (mobileMenuOpen) {
                  setMobileMenuOpen(false);
                  setMobileSubpanelId(null);
                  setProfileOpen(false);
                } else {
                  setProfileOpen(false);
                  setMobileSubpanelId(null);
                  setMobileMenuOpen(true);
                }
              }}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Megamenu / Search Panel */}
      {activeMenu && (
        <div
          className={`clx-nav-desktop-megamenu ${
            activeMenu === 'search' ? 'search-panel' : ''
          }`}
          onMouseEnter={cancelDesktopClose}
          onMouseLeave={scheduleDesktopClose}
        >
          {activeMenu === 'search' ? (
            <div
              className="clx-nav-mega-grid clx-nav-mega-cols-1"
              style={{
                marginLeft: gridOffset,
                gridTemplateColumns: 'minmax(0, 1fr)',
              }}
            >
              <div className="clx-nav-search-card">
                <div className="clx-nav-search-input-wrap">
                  <input
                    ref={searchInputRef}
                    type="text"
                    className="clx-nav-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(
                      'search-placeholder',
                      'Search parameters...'
                    )}
                  />
                </div>
                {renderSearchContent(false)}
              </div>
            </div>
          ) : (
            currentDesktopMenu && (
              <div
                className={`clx-nav-mega-grid clx-nav-mega-cols-${currentDesktopMenu.groups.length}`}
                style={{ marginLeft: gridOffset }}
              >
                {currentDesktopMenu.groups.map((group) =>
                  renderGroupCard(group, false)
                )}
              </div>
            )
          )}
        </div>
      )}

      {/* Mobile Drawer & Slide-In Subpanels */}
      <nav
        className={`clx-nav-mobile-drawer ${mobileMenuOpen ? 'open' : ''} ${
          mobileSubpanelId ? 'subpanel-open' : ''
        }`}
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
      >
        <ul className="clx-nav-mobile-list">
          {NAV_MENUS.map((menu) => (
            <li key={menu.id}>
              <button
                type="button"
                className="clx-nav-mobile-item-btn"
                onClick={() => setMobileSubpanelId(menu.id)}
              >
                <span>{t(menu.i18nKey, menu.fallback)}</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 6 15 12 9 18" />
                </svg>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="clx-nav-mobile-item-btn"
              onClick={() => {
                setMobileLangQuery('');
                setMobileSubpanelId('language');
              }}
            >
              <span className="clx-nav-mobile-lang-label">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>
                  Language: <strong>{currentLocaleObj.label}</strong>
                </span>
              </span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 6 15 12 9 18" />
              </svg>
            </button>
          </li>
        </ul>

        <div className="clx-nav-mobile-actions">
          <button
            type="button"
            className="clx-nav-btn-secondary clx-nav-mobile-full-btn"
            onClick={() => setProfileOpen((prev) => !prev)}
          >
            {t('btn-login', 'Sign In')}
          </button>
          <Link
            href="/calculator"
            className="clx-nav-btn-primary clx-nav-mobile-full-btn"
            onClick={closeAllOverlays}
          >
            {t('btn-contact', 'Get Pricing')}
          </Link>
          {renderProfileDropdown(true)}
        </div>

        <div
          className={`clx-nav-mobile-subpanel ${
            mobileSubpanelId ? 'open' : ''
          }`}
          aria-hidden={!mobileSubpanelId}
        >
          {mobileSubpanelId === 'language' ? (
            <div className="clx-nav-mobile-lang-panel">
              <div className="clx-nav-lang-search-box">
                <SearchIcon size={18} />
                <input
                  type="text"
                  value={mobileLangQuery}
                  onChange={(e) => setMobileLangQuery(e.target.value)}
                  placeholder="Search"
                />
              </div>
              <div className="clx-nav-lang-list">
                {filterLocales(mobileLangQuery).map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    className={`clx-nav-lang-row ${
                      opt.code === locale ? 'active' : ''
                    }`}
                    onClick={() => {
                      setLocale(opt.code);
                      closeAllOverlays();
                    }}
                  >
                    <span className="clx-nav-lang-title">{opt.label}</span>
                    <span className="clx-nav-lang-region">{opt.region}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            currentMobileMenu && (
              <div className="clx-nav-mobile-subpanel-groups">
                {currentMobileMenu.groups.map((group) =>
                  renderGroupCard(group, true)
                )}
              </div>
            )
          )}
        </div>
      </nav>

      {/* Mobile Fullscreen Search Overlay */}
      {mobileSearchOpen && (
        <div className="clx-nav-mobile-search-overlay">
          <div className="clx-nav-mobile-search-head">
            <button
              type="button"
              className="clx-nav-mobile-search-close"
              aria-label="Close search overlay"
              onClick={() => setMobileSearchOpen(false)}
            >
              <CloseIcon size={24} />
            </button>
          </div>
          <div className="clx-nav-mobile-search-body">
            <div className="clx-nav-mobile-search-input-wrap">
              <input
                ref={mobileSearchInputRef}
                type="text"
                className="clx-nav-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search-placeholder', 'Search parameters...')}
              />
              <span className="clx-nav-mobile-search-embed-icon">
                <SearchIcon size={20} />
              </span>
            </div>
            {renderSearchContent(true)}
          </div>
        </div>
      )}

      {/* Mobile Bottom Dots Drawer */}
      {mobileDotsOpen && (
        <>
          <div
            className="clx-nav-mobile-dots-backdrop"
            onClick={() => setMobileDotsOpen(false)}
          />
          <aside
            className="clx-nav-mobile-dots-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="More navigation links"
          >
            <div className="clx-nav-mobile-dots-head">
              <span>More</span>
              <button
                type="button"
                className="clx-nav-mobile-dots-close"
                aria-label="Close menu drawer"
                onClick={() => setMobileDotsOpen(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>
            <ul className="clx-nav-mobile-dots-list">
              {THREE_DOT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={closeAllOverlays}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </>
      )}

      {/* Desktop Language Modal */}
      {langModalOpen && (
        <div
          className="clx-nav-lang-backdrop"
          onClick={() => setLangModalOpen(false)}
        >
          <div
            className="clx-nav-lang-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="clx-nav-lang-head">
              <h3>{t('lang-select-title', 'Language and Region')}</h3>
              <button
                type="button"
                className="clx-nav-lang-close"
                aria-label="Close language options selector"
                onClick={() => setLangModalOpen(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <div className="clx-nav-lang-search-wrap">
              <div className="clx-nav-lang-search-box">
                <SearchIcon size={18} />
                <input
                  type="text"
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  placeholder="Search"
                  autoFocus
                />
              </div>
            </div>
            <div className="clx-nav-lang-list">
              {filterLocales(langQuery).length === 0 ? (
                <div className="clx-nav-lang-empty">No languages found</div>
              ) : (
                filterLocales(langQuery).map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    className={`clx-nav-lang-row ${
                      opt.code === locale ? 'active' : ''
                    }`}
                    onClick={() => {
                      setLocale(opt.code);
                      setLangModalOpen(false);
                    }}
                  >
                    <span className="clx-nav-lang-title">{opt.label}</span>
                    <span className="clx-nav-lang-region">{opt.region}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}