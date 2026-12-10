import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Images, Menu, Moon, Sun, X } from 'lucide-react';

export type AppView = 'home' | 'gallery';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  activeView: AppView;
  onNavigate: (view: AppView, sectionHash?: string) => void;
}

interface NavItem {
  label: string;
  view: AppView;
  href: string;
}

const NAV_LINKS: NavItem[] = [
  { href: '#motto', label: 'Motto', view: 'home' },
  { href: '#exhibition', label: 'Exhibition', view: 'home' },
  { href: '#gallery', label: 'Gallery', view: 'gallery' },
  { href: '#schedule', label: 'Schedule', view: 'home' },
  { href: '#join', label: 'Join', view: 'home' },
];

export default function Navbar({
  theme,
  onToggleTheme,
  activeView,
  onNavigate,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(item.view, item.view === 'home' ? item.href : undefined);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 bg-[var(--bg)]/82 backdrop-blur-md text-[var(--fg)] ${
        isScrolled || mobileMenuOpen || activeView === 'gallery'
          ? 'border-b border-[var(--border)]'
          : 'border-b border-transparent'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Crest & Wordmark */}
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            setMobileMenuOpen(false);
            onNavigate('home', '#top');
          }}
          className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-[var(--accent)] whitespace-nowrap shrink-0 min-h-[44px] transition-opacity duration-150 hover:opacity-85"
          aria-label="DAMOL home"
        >
          <span className="damol-mark w-6 shrink-0" aria-hidden="true" />
          <span>DAMOL</span>
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center md:gap-5 lg:gap-8">
          {NAV_LINKS.map((item) => {
            const isActiveTab = item.view === 'gallery' && activeView === 'gallery';
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => handleLinkClick(event, item)}
                aria-current={isActiveTab ? 'page' : undefined}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                  isActiveTab
                    ? 'text-[var(--fg)] border-[var(--accent)]'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--fg)] hover:border-[var(--accent)]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Desktop Theme Toggle + Mobile Gallery Button & Hamburger */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Quick Gallery Button (exact height match with hamburger button) */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('gallery');
            }}
            aria-current={activeView === 'gallery' ? 'page' : undefined}
            className={`md:hidden inline-flex items-center justify-center gap-2 h-10 px-3.5 text-xs font-semibold leading-none rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
              activeView === 'gallery'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
            }`}
          >
            <Images className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Gallery</span>
          </button>

          {/* Desktop Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="hidden md:inline-flex items-center justify-center gap-2 h-10 px-3.5 text-xs font-semibold leading-none rounded-lg border border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Dark mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] cursor-pointer transition-colors duration-150 shrink-0"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            key="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-[var(--border)] bg-[var(--bg)]/98 backdrop-blur-lg text-[var(--fg)]"
          >
            <div className="px-4 py-3 flex flex-col divide-y divide-[var(--border)]">
              {NAV_LINKS.map((item) => {
                const isActiveTab = item.view === 'gallery' && activeView === 'gallery';
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(event) => handleLinkClick(event, item)}
                    aria-current={isActiveTab ? 'page' : undefined}
                    className={`min-h-[48px] flex items-center justify-between text-base font-semibold transition-colors duration-150 ${
                      isActiveTab
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--fg)] hover:text-[var(--accent)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActiveTab && (
                      <span className="font-mono text-xs text-[var(--accent)]">Active</span>
                    )}
                  </a>
                );
              })}

              {/* Mobile Theme Switcher inside Hamburger Menu */}
              <div className="pt-3 pb-1.5 flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-[var(--muted)]">Appearance</span>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center justify-center gap-2 px-3.5 min-h-[40px] text-xs font-semibold rounded-md border border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Switch to light mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Switch to dark mode</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
