import { useTranslation } from 'react-i18next';
import SectionHeader from './SectionHeader';

const featureIcons = {
  latencyTracking: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18h18" />
      <path d="M8 18V6" />
      <path d="M8 10c2 0 3 4 5 4s3-6 5-6" />
    </svg>
  ),
  circadianAnchoring: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
    </svg>
  ),
  minimalistUI: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="3" />
      <path d="M11 18h2" />
    </svg>
  ),
};

export default function Solution() {
  const { t } = useTranslation();
  const featureKeys = ['latencyTracking', 'circadianAnchoring', 'minimalistUI'];

  return (
    <section id="solution" className="border-t border-line bg-page py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <SectionHeader title={t('solution.headline')} className="lg:sticky lg:top-28" />
        </div>

        <ul role="list" className="lg:col-span-7 lg:col-start-6">
          {featureKeys.map((key, i) => (
            <li
              key={key}
              className={`grid gap-4 py-8 sm:grid-cols-[40px_1fr] ${i > 0 ? 'border-t border-line' : 'lg:pt-0'}`}
            >
              <div className="pt-1 text-lamp/85">{featureIcons[key]}</div>
              <div>
                <h3 className="text-xl font-medium text-ink">{t(`solution.features.${key}.title`)}</h3>
                <p className="mt-3 max-w-[56ch] leading-relaxed text-ink-2">{t(`solution.features.${key}.desc`)}</p>
                <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-ink-3">{t(`solution.features.${key}.detail`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
