import { useTranslation } from 'react-i18next';
import SectionHeader from './SectionHeader';

const icons = {
  nightstand: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="16" height="9" rx="1.5" />
      <path d="M4 15h16M9 7h6" />
    </svg>
  ),
  mattress: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 15h18M3 18v2M21 18v2" />
      <path d="M6 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
    </svg>
  ),
  noWearable: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M9 7V3h6v4M9 17v4h6v-4M4 4l16 16" />
    </svg>
  ),
};

function SpecBlock({ prefix, icon }) {
  const { t } = useTranslation();
  const specs = t(`tech.${prefix}.specs`, { returnObjects: true });

  return (
    <div className="flex h-full flex-col rounded-2xl border border-line bg-card p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <span className="text-ink-3">{icon}</span>
        <span className="text-sm text-ink-3">{t(`tech.${prefix}.badge`)}</span>
      </div>
      <h3 className="mt-6 text-xl font-medium text-ink">{t(`tech.${prefix}.title`)}</h3>
      <p className="mt-3 leading-relaxed text-ink-2">{t(`tech.${prefix}.desc`)}</p>
      <ul className="mt-6 border-t border-line">
        {Array.isArray(specs) &&
          specs.map((spec) => (
            <li key={spec} className="flex h-10 items-center border-b border-line font-mono text-[13px] text-ink-2 last:border-b-0">
              {spec}
            </li>
          ))}
      </ul>
    </div>
  );
}

export default function TechSpecs() {
  const { t } = useTranslation();

  return (
    <section id="tech" className="border-t border-line bg-page py-24 sm:py-32">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <SectionHeader label={t('tech.badge')} title={t('tech.headline')} />

        <div className="mt-12 flex max-w-3xl gap-4">
          <span className="mt-1 shrink-0 text-ink-3">{icons.noWearable}</span>
          <div>
            <h3 className="text-base font-medium text-ink">{t('tech.noWearableNotice.title')}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">{t('tech.noWearableNotice.desc')}</p>
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <SpecBlock prefix="primary" icon={icons.nightstand} />
          <SpecBlock prefix="fallback" icon={icons.mattress} />
        </div>
      </div>
    </section>
  );
}
