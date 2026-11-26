import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isFr = i18n.language?.startsWith('fr');
  const toggleLang = () => i18n.changeLanguage(isFr ? 'en' : 'fr');

  const links = [
    { href: '#problem', label: t('nav.problem') },
    { href: '#solution', label: t('nav.solution') },
    { href: '#demo', label: t('nav.demo') },
    { href: '#personas', label: t('nav.personas') },
    { href: '#tech', label: t('nav.tech') },
  ];

  const solid = scrolled || menuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ease-night ${
        solid ? 'border-line bg-page/90 backdrop-blur-md' : 'border-transparent bg-gradient-to-b from-page/75 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 sm:px-8">
        <a href="#" className="text-[17px] font-medium tracking-[-0.01em] text-ink">
          Onset
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-ink-2 transition-colors duration-150 hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <button
            onClick={toggleLang}
            className="font-mono text-xs text-ink-2 transition-colors duration-150 hover:text-ink"
            aria-label={isFr ? 'English' : 'Français'}
          >
            {isFr ? 'EN' : 'FR'}
          </button>
          <a
            href="#waitlist"
            className="inline-flex h-9 items-center rounded-lg bg-raised px-4 text-sm text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-line-strong transition-colors duration-150 hover:bg-[#222735]"
          >
            {t('nav.joinWaitlist')}
          </a>
        </div>

        <div className="flex items-center gap-4 md:hidden">
          <button onClick={toggleLang} className="font-mono text-xs text-ink-3 hover:text-ink">
            {isFr ? 'EN' : 'FR'}
          </button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-2 transition-colors duration-150 hover:text-ink"
            aria-label={t('nav.menu')}
            aria-expanded={menuOpen}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {menuOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M4 8h16M4 16h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
            className="border-t border-line bg-page md:hidden"
          >
            <div className="flex flex-col px-6 py-4">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 items-center text-sm text-ink-2 hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#waitlist"
                onClick={() => setMenuOpen(false)}
                className="mt-2 flex h-11 items-center justify-center rounded-lg bg-lamp text-sm font-medium text-lamp-ink"
              >
                {t('nav.joinWaitlist')}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
