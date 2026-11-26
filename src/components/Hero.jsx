import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import WaitlistForm from './WaitlistForm';
import NightTimeline from './NightTimeline';

const enter = {
  hidden: { opacity: 0, y: 8 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: 0.05 + i * 0.06, ease: [0.2, 0, 0, 1] },
  }),
};

export default function Hero() {
  const { t } = useTranslation();

  return (
    <section className="relative isolate overflow-hidden bg-page">
      {/* Scene: a nightstand at 1 a.m. */}
      <img
        src="/hero-night.jpg"
        alt={t('hero.sceneAlt')}
        width="1376"
        height="768"
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[72%_35%] opacity-90"
      />
      <div
        className="absolute inset-0 -z-10 bg-page/55 md:bg-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(90deg, #0b0d14 0%, rgb(11 13 20 / 0.82) 32%, rgb(11 13 20 / 0.2) 62%, rgb(11 13 20 / 0) 100%)',
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-page via-page/70 to-transparent" aria-hidden="true" />

      <div className="mx-auto flex min-h-[100svh] max-w-[1200px] flex-col px-6 pt-28 sm:px-8 lg:pt-40">
        <motion.div initial="hidden" animate="visible" className="max-w-[600px]">
          <motion.h1
            variants={enter}
            className="font-display text-[40px] leading-[1.08] tracking-[-0.02em] text-balance text-ink sm:text-[56px] lg:text-[64px] lg:leading-[1.04]"
          >
            {t('hero.headline')}
          </motion.h1>

          <motion.p variants={enter} custom={1} className="mt-6 max-w-[520px] text-lg leading-relaxed text-ink-2">
            {t('hero.sub')}
          </motion.p>

          <motion.div variants={enter} custom={2} className="mt-8 max-w-[520px]">
            <WaitlistForm compact />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-3">
              <span>{t('hero.ctaSub')}</span>
              <a
                href="#demo"
                className="inline-flex items-center gap-1 text-ink-2 underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline"
              >
                {t('hero.tryDemo')}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M19 12l-7 7-7-7" />
                </svg>
              </a>
            </div>
          </motion.div>
        </motion.div>

        {/* The night, rising from the bottom edge */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={enter}
          custom={3}
          className="mt-auto pt-16"
        >
          <div className="max-w-[760px] rounded-t-2xl border border-b-0 border-line bg-card/85 px-6 pb-10 pt-6 backdrop-blur-sm sm:px-8">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm text-ink-2">{t('hero.tonight')}</p>
              <span className="whitespace-nowrap font-mono text-[11px] text-ink-3">{t('demo.airplaneBadge')} · {t('demo.signalQuality')}</span>
            </div>
            <NightTimeline duration={450} height={104} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
