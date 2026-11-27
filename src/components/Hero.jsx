import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import WaitlistForm from './WaitlistForm';
import NightTimeline from './NightTimeline';

const enter = {
  hidden: { opacity: 0, y: 8 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: 0.04 + i * 0.06, ease: [0.2, 0, 0, 1] },
  }),
};

export default function Hero() {
  const { t } = useTranslation();

  return (
    <section className="relative isolate overflow-hidden bg-page">
      {/* Scene: a nightstand at 1 a.m. Keep right half clear so the phone & lamp breathe */}
      <img
        src="/hero-night.jpg"
        alt={t('hero.sceneAlt')}
        width="1376"
        height="768"
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[74%_42%] opacity-95"
      />
      <div
        className="absolute inset-0 -z-10 bg-page/60 md:bg-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(90deg, #0b0d14 0%, rgb(11 13 20 / 0.88) 36%, rgb(11 13 20 / 0.34) 56%, rgb(11 13 20 / 0.04) 78%, rgb(11 13 20 / 0) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-page via-page/55 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-[100svh] max-w-[1200px] flex-col justify-between px-6 pb-10 pt-24 sm:px-8 lg:pt-32">
        <motion.div initial="hidden" animate="visible" className="max-w-[560px]">
          <motion.h1
            variants={enter}
            className="font-display text-[40px] leading-[1.06] tracking-[-0.02em] text-balance text-ink sm:text-[54px] lg:text-[62px] lg:leading-[1.03]"
          >
            {t('hero.headline')}
          </motion.h1>

          <motion.p variants={enter} custom={1} className="mt-5 max-w-[500px] text-[17px] leading-relaxed text-ink-2 sm:text-lg">
            {t('hero.sub')}
          </motion.p>

          <motion.div variants={enter} custom={2} className="mt-7 max-w-[490px]">
            <WaitlistForm compact />
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-ink-3">
              <span>{t('hero.ctaSub')}</span>
              <a
                href="#demo"
                className="inline-flex items-center gap-1.5 text-ink-2 underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline"
              >
                <span>{t('hero.tryDemo')}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M19 12l-7 7-7-7" />
                </svg>
              </a>
            </div>
          </motion.div>
        </motion.div>

        {/* Compact onset signature trace tucked below the left column so the nightstand stays unobstructed */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={enter}
          custom={3}
          className="mt-10 max-w-[520px]"
        >
          <div className="rounded-2xl border border-line bg-deep/80 px-5 pb-4 pt-4 backdrop-blur-md">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-medium text-ink-2">{t('hero.tonight')}</p>
              <span className="text-xs text-ink-3">{t('hero.offlineNote')}</span>
            </div>
            <NightTimeline duration={450} anchorEnabled={false} height={64} showLegend={false} compact />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
