import { useTranslation } from 'react-i18next';
import WaitlistForm from './WaitlistForm';

export default function Footer() {
  const { t } = useTranslation();

  const links = [
    { href: '#problem', label: t('nav.problem') },
    { href: '#solution', label: t('nav.solution') },
    { href: '#demo', label: t('nav.demo') },
    { href: '#personas', label: t('nav.personas') },
    { href: '#tech', label: t('nav.tech') },
  ];

  return (
    <footer id="waitlist" className="border-t border-line bg-page pt-24 sm:pt-32">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <WaitlistForm compact={false} />

        <div className="mt-24 flex flex-col items-start justify-between gap-6 border-t border-line py-8 sm:flex-row sm:items-center">
          <div className="flex items-baseline gap-3">
            <span className="text-[15px] font-medium text-ink">Onset</span>
            <span className="font-mono text-xs text-ink-3">v1.0-alpha</span>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-3" aria-label="Footer">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="transition-colors duration-150 hover:text-ink">
                {l.label}
              </a>
            ))}
          </nav>

          <p className="text-sm text-ink-3">{t('footer.copy')}</p>
        </div>
      </div>
    </footer>
  );
}
