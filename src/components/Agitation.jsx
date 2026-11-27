import { useTranslation } from 'react-i18next';
import SectionHeader from './SectionHeader';

const icons = {
  clock: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  gap: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12h4M17 12h4M7 8v8M17 8v8" />
      <path d="M10 12h4" strokeDasharray="1 2" />
    </svg>
  ),
};

export default function Agitation() {
  const { t } = useTranslation();

  const stats = ['latency', 'realSleep', 'debt'].map((k) => ({
    key: k,
    value: t(`agitation.stats.${k}.value`),
    label: t(`agitation.stats.${k}.label`),
    desc: t(`agitation.stats.${k}.desc`),
  }));

  const blocks = [
    { key: 'latencyGap', icon: icons.gap },
    { key: 'orthosomnia', icon: icons.clock },
  ];

  return (
    <section id="problem" className="border-t border-line bg-page py-24 sm:py-32">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <SectionHeader title={t('agitation.headline')} intro={t('agitation.intro')} />

        <dl className="mt-16 grid border-t border-line sm:grid-cols-3">
          {stats.map((s, i) => (
            <div
              key={s.key}
              className={`flex flex-col py-8 sm:pr-8 ${i > 0 ? 'border-t border-line sm:border-l sm:border-t-0 sm:pl-8' : ''}`}
            >
              <dt className="order-2 mt-3 text-sm font-medium text-ink">{s.label}</dt>
              <dd className={`order-1 font-display text-[44px] leading-none tracking-[-0.02em] tabular sm:text-[48px] ${s.key === 'debt' ? 'text-lamp' : 'text-ink'}`}>
                {s.value}
              </dd>
              <dd className="order-3 mt-1.5 text-sm text-ink-3">{s.desc}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 grid gap-12 border-t border-line pt-14 md:grid-cols-2 md:gap-16">
          {blocks.map((b) => (
            <div key={b.key}>
              <div className="text-ink-3">{b.icon}</div>
              <h3 className="mt-4 text-xl font-medium text-ink">{t(`agitation.${b.key}.title`)}</h3>
              <p className="mt-3 max-w-[520px] leading-relaxed text-ink-2">{t(`agitation.${b.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
