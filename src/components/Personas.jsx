import { useTranslation } from 'react-i18next';
import SectionHeader from './SectionHeader';

export default function Personas() {
  const { t } = useTranslation();
  const keys = ['developer', 'shiftWorker', 'biohacker'];

  return (
    <section id="personas" className="border-t border-line bg-page py-24 sm:py-32">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <SectionHeader label={t('personas.badge')} title={t('personas.headline')} />

        <div className="mt-16">
          {/* Column labels, desktop only */}
          <div className="hidden grid-cols-12 gap-8 border-b border-line pb-4 text-sm text-ink-3 md:grid">
            <span className="col-span-3" />
            <span className="col-span-4">{t('personas.painLabel')}</span>
            <span className="col-span-5">{t('personas.helpLabel')}</span>
          </div>

          {keys.map((key) => (
            <div key={key} className="grid gap-4 border-b border-line py-8 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-3">
                <h3 className="text-xl font-medium text-ink">{t(`personas.cards.${key}.title`)}</h3>
                <p className="mt-1 text-sm text-ink-3">{t(`personas.cards.${key}.tag`)}</p>
              </div>
              <div className="md:col-span-4">
                <p className="mb-1 text-sm text-ink-3 md:hidden">{t('personas.painLabel')}</p>
                <p className="leading-relaxed text-ink-2">{t(`personas.cards.${key}.pain`)}</p>
              </div>
              <div className="md:col-span-5">
                <p className="mb-1 text-sm text-ink-3 md:hidden">{t('personas.helpLabel')}</p>
                <p className="leading-relaxed text-ink">{t(`personas.cards.${key}.solution`)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
