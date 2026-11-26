import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeader from './SectionHeader';
import NightTimeline, { ONSET_MINUTE, wakeMinute } from './NightTimeline';
import { PhoneFrame, SetupScreen, formatDuration } from './Phone';

const STAGE_KEYS = ['setup', 'latency', 'onset', 'sliding', 'wake'];

export default function LiveDemo() {
  const { t } = useTranslation();

  const [durationMinutes, setDurationMinutes] = useState(450);
  const [anchorEnabled, setAnchorEnabled] = useState(true);
  const [anchorTime] = useState('08:00');
  const [isAsleep, setIsAsleep] = useState(false);
  const [currentStage, setCurrentStage] = useState('setup');
  const [showTelemetryHUD, setShowTelemetryHUD] = useState(false);

  const wake = wakeMinute(durationMinutes, anchorEnabled, anchorTime);
  const asleepDuration = Math.max(0, wake - ONSET_MINUTE);

  const stageData = {
    setup: {
      step: 1,
      cursor: null,
      breathingRate: '16 br/min',
      stability: '48%',
      elapsedBedTime: '0h 00m',
      elapsedSleepTime: '0h 00m',
      sleepState: t('demo.telemetry.stateLabels.awake'),
    },
    latency: {
      step: 2,
      cursor: 9,
      breathingRate: '14 br/min',
      stability: '72%',
      elapsedBedTime: '0h 09m',
      elapsedSleepTime: '0h 00m',
      sleepState: t('demo.telemetry.stateLabels.fallingAsleep'),
    },
    onset: {
      step: 3,
      cursor: ONSET_MINUTE,
      breathingRate: '12 br/min',
      stability: '94%',
      elapsedBedTime: '0h 14m',
      elapsedSleepTime: '0h 00m',
      sleepState: t('demo.telemetry.stateLabels.deepSleep'),
    },
    sliding: {
      step: 4,
      cursor: Math.max(ONSET_MINUTE + 15, wake - 15),
      breathingRate: '11 br/min',
      stability: '96%',
      elapsedBedTime: formatDuration(Math.max(ONSET_MINUTE + 15, wake - 15)),
      elapsedSleepTime: formatDuration(Math.max(0, wake - ONSET_MINUTE - 15)),
      sleepState: t('demo.telemetry.stateLabels.deepSleep'),
    },
    wake: {
      step: 5,
      cursor: wake,
      breathingRate: '14 br/min',
      stability: '76%',
      elapsedBedTime: formatDuration(wake),
      elapsedSleepTime: formatDuration(asleepDuration),
      sleepState: t('demo.telemetry.stateLabels.lightSleep'),
    },
  };

  const current = stageData[currentStage];
  const stageIdx = STAGE_KEYS.indexOf(currentStage);

  const handleSelectStage = (stageKey) => {
    setCurrentStage(stageKey);
    setIsAsleep(stageKey !== 'setup');
  };

  const handleStartSleep = () => {
    setIsAsleep(true);
    setCurrentStage('latency');
  };

  const handleWakeUp = () => {
    setIsAsleep(false);
    setCurrentStage('setup');
    setShowTelemetryHUD(false);
  };

  return (
    <section id="demo" className="border-t border-line bg-page py-24 sm:py-32">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <SectionHeader label={t('demo.badge')} title={t('demo.headline')} intro={t('demo.sub')} />

        {/* Stage selector */}
        <div
          role="tablist"
          aria-label={t('demo.simulationControls')}
          className="mt-12 grid grid-cols-2 gap-1 rounded-xl border border-line bg-card p-1 sm:grid-cols-5"
        >
          {STAGE_KEYS.map((id, i) => {
            const active = currentStage === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectStage(id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
                  active
                    ? 'bg-raised text-ink ring-1 ring-line-strong'
                    : 'text-ink-3 hover:bg-raised/50 hover:text-ink-2'
                }`}
              >
                <span className={`font-mono text-xs tabular ${active ? 'text-lamp' : 'text-ink-3'}`}>
                  0{i + 1}
                </span>
                <span className="truncate">{t(`demo.stages.${id}.name`)}</span>
              </button>
            );
          })}
        </div>

        {/* Phone + Night timeline & readings */}
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Phone preview */}
          <div className="flex justify-center lg:col-span-5">
            <PhoneFrame dim={isAsleep}>
              {!isAsleep ? (
                <SetupScreen
                  duration={durationMinutes}
                  onDuration={setDurationMinutes}
                  anchorEnabled={anchorEnabled}
                  onAnchor={setAnchorEnabled}
                  anchorTime={anchorTime}
                  onStart={handleStartSleep}
                />
              ) : (
                <div
                  onClick={() => setShowTelemetryHUD(!showTelemetryHUD)}
                  className="flex flex-1 cursor-pointer select-none flex-col justify-between bg-black px-5 pb-5 pt-10 text-center"
                >
                  <div className="flex flex-1 flex-col items-center justify-center">
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-400 ${
                        currentStage === 'onset' || currentStage === 'wake' ? 'bg-lamp' : 'bg-[#3a3f4c]'
                      }`}
                      aria-hidden="true"
                    />
                    <p className="mt-4 text-xs text-ink-3">
                      {t(`demo.phoneStatus.${currentStage}`)}
                    </p>
                    <p className="mt-1 text-[11px] text-[#4c5363]">
                      {t('demo.tapToInspect')}
                    </p>

                    <AnimatePresence>
                      {showTelemetryHUD && (
                        <motion.dl
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                          className="mt-6 w-full space-y-2 rounded-xl border border-line bg-[#0b0d14] p-3 text-left font-mono text-[11px] tabular"
                        >
                          <div className="flex justify-between">
                            <dt className="text-ink-3">{t('demo.telemetry.breathingRate')}</dt>
                            <dd className="text-ink">{current.breathingRate}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-ink-3">{t('demo.telemetry.cadenceStability')}</dt>
                            <dd className="text-ink">{current.stability}</dd>
                          </div>
                          <div className="flex justify-between border-t border-line pt-2 text-ink-3">
                            <dt>{t('demo.airplaneBadge')}</dt>
                            <dd>{t('demo.signalQuality')}</dd>
                          </div>
                        </motion.dl>
                      )}
                    </AnimatePresence>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWakeUp();
                    }}
                    className="h-10 w-full rounded-xl border border-line text-xs text-ink-3 transition-colors duration-150 hover:border-line-strong hover:text-ink"
                  >
                    {t('demo.stopSleepBtn')}
                  </button>
                </div>
              )}
            </PhoneFrame>
          </div>

          {/* Right: Timeline + Stage details */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            {/* Night timeline card */}
            <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
              <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-ink-2">
                  {t('demo.durationLabel')} · <span className="font-mono text-ink tabular">{formatDuration(durationMinutes)}</span>
                </p>
                <span className="font-mono text-xs text-ink-3 tabular">{current.sleepState}</span>
              </div>

              <NightTimeline
                duration={durationMinutes}
                anchorEnabled={anchorEnabled}
                anchorTime={anchorTime}
                cursor={current.cursor}
                height={148}
              />
            </div>

            {/* Active stage details */}
            <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
              <p className="font-mono text-xs text-ink-3 tabular">{t('demo.phase', { n: current.step })}</p>
              <h3 className="mt-2 text-xl font-medium text-ink">
                {t(`demo.stages.${currentStage}.name`)}
              </h3>
              <p className="mt-2 max-w-xl leading-relaxed text-ink-2">
                {t(`demo.stages.${currentStage}.desc`)}
              </p>

              {/* Readings */}
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-6 sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-ink-3">{t('demo.telemetry.breathingRate')}</dt>
                  <dd className="mt-1 font-mono text-sm text-ink tabular">{current.breathingRate}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-3">{t('demo.telemetry.cadenceStability')}</dt>
                  <dd className="mt-1 font-mono text-sm text-ink tabular">{current.stability}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-3">{t('demo.telemetry.inBed')}</dt>
                  <dd className="mt-1 font-mono text-sm text-ink tabular">{current.elapsedBedTime}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-3">{t('demo.telemetry.asleep')}</dt>
                  <dd className={`mt-1 font-mono text-sm tabular ${currentStage === 'onset' || currentStage === 'wake' ? 'text-lamp' : 'text-ink'}`}>
                    {current.elapsedSleepTime}
                  </dd>
                </div>
              </dl>

              {/* Comparison */}
              <div className="mt-6 border-t border-line pt-6">
                <p className="text-xs text-ink-3">{t('demo.telemetry.traditionalComparison')}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex items-start gap-2.5 text-ink-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3" aria-hidden="true" />
                    <span>{t('demo.telemetry.tradAlarmLoss')}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-ink">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lamp" aria-hidden="true" />
                    <span>{t('demo.telemetry.onsetGuaranteed')}</span>
                  </li>
                </ul>
              </div>

              {/* Step controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectStage(STAGE_KEYS[Math.max(0, stageIdx - 1)])}
                    disabled={stageIdx === 0}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-raised px-3 text-sm text-ink ring-1 ring-line-strong transition-colors duration-150 hover:bg-[#222735] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    {t('demo.prev')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectStage(STAGE_KEYS[Math.min(STAGE_KEYS.length - 1, stageIdx + 1)])}
                    disabled={stageIdx === STAGE_KEYS.length - 1}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-lamp px-4 text-sm font-medium text-lamp-ink transition-colors duration-150 hover:bg-lamp-hover disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {t('demo.next')}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleWakeUp}
                  className="text-sm text-ink-3 transition-colors duration-150 hover:text-ink"
                >
                  {t('demo.reset')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
