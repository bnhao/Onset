import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeader from './SectionHeader';
import NightTimeline, { ONSET_MINUTE, clock, minutesAfterBed, wakeMinute } from './NightTimeline';
import { PhoneFrame, SetupScreen, formatDuration } from './Phone';

const STAGE_KEYS = ['setup', 'latency', 'onset', 'sliding', 'wake'];

export default function LiveDemo() {
  const { t } = useTranslation();
  const tabRefs = useRef([]);

  const [durationMinutes, setDurationMinutes] = useState(450);
  const [anchorEnabled, setAnchorEnabled] = useState(true);
  const [anchorTime, setAnchorTime] = useState('08:00');
  const [currentStage, setCurrentStage] = useState('setup');
  const [showTelemetryHUD, setShowTelemetryHUD] = useState(false);

  const isAsleep = currentStage !== 'setup';
  const anchorMinute = minutesAfterBed(anchorTime);
  const wake = wakeMinute(durationMinutes, anchorEnabled, anchorTime);
  const anchorHit = anchorEnabled && ONSET_MINUTE + durationMinutes > anchorMinute;
  const asleepDuration = Math.max(0, wake - ONSET_MINUTE);
  const slidingCursor = Math.max(ONSET_MINUTE + 15, wake - 15);

  const stageData = {
    setup: {
      step: 1,
      cursor: 0,
      timeLabel: clock(0),
      hideClock: false,
      breathingRate: '16 br/min',
      stability: '48%',
      elapsedBedTime: '0h 00m',
      elapsedSleepTime: '0h 00m',
      sleepState: t('demo.telemetry.stateLabels.awake'),
    },
    latency: {
      step: 2,
      cursor: 9,
      timeLabel: clock(9),
      hideClock: true,
      breathingRate: '14 br/min',
      stability: '74%',
      elapsedBedTime: '0h 09m',
      elapsedSleepTime: '0h 00m',
      sleepState: t('demo.telemetry.stateLabels.fallingAsleep'),
    },
    onset: {
      step: 3,
      cursor: ONSET_MINUTE,
      timeLabel: clock(ONSET_MINUTE),
      hideClock: true,
      breathingRate: '12 br/min',
      stability: '93%',
      elapsedBedTime: '0h 14m',
      elapsedSleepTime: '0h 00m',
      sleepState: t('demo.telemetry.stateLabels.lightSleep'),
    },
    sliding: {
      step: 4,
      cursor: slidingCursor,
      timeLabel: clock(slidingCursor),
      hideClock: true,
      breathingRate: '13 br/min',
      stability: '88%',
      elapsedBedTime: formatDuration(slidingCursor),
      elapsedSleepTime: formatDuration(Math.max(0, slidingCursor - ONSET_MINUTE)),
      sleepState: t('demo.telemetry.stateLabels.lightSleep'),
    },
    wake: {
      step: 5,
      cursor: wake,
      timeLabel: clock(wake),
      hideClock: false,
      breathingRate: '15 br/min',
      stability: '78%',
      elapsedBedTime: formatDuration(wake),
      elapsedSleepTime: formatDuration(asleepDuration),
      sleepState: t('demo.telemetry.stateLabels.lightSleep'),
    },
  };

  const current = stageData[currentStage];
  const stageIdx = STAGE_KEYS.indexOf(currentStage);

  const selectStage = (stageKey, focusTab = false) => {
    setCurrentStage(stageKey);
    const idx = STAGE_KEYS.indexOf(stageKey);
    const btn = tabRefs.current[idx];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (focusTab) btn.focus();
    }
  };

  const handleTabKeyDown = (e, index) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (index + 1) % STAGE_KEYS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + STAGE_KEYS.length) % STAGE_KEYS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = STAGE_KEYS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      selectStage(STAGE_KEYS[nextIdx], true);
    }
  };

  const handleReset = () => {
    setCurrentStage('setup');
    setShowTelemetryHUD(false);
  };

  const stageDescription = t(`demo.stages.${currentStage}.desc`, {
    duration: formatDuration(durationMinutes),
    wake: clock(wake),
    asleep: formatDuration(asleepDuration),
  });

  return (
    <section id="demo" className="border-t border-line bg-deep py-24 sm:py-32">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <SectionHeader title={t('demo.headline')} intro={t('demo.sub')} />

        {/* Single-row scrollable tablist with selection-follows-focus keyboard support */}
        <div
          role="tablist"
          aria-label={t('demo.simulationControls')}
          className="no-scrollbar mt-12 flex gap-1 overflow-x-auto rounded-xl border border-line bg-card p-1"
        >
          {STAGE_KEYS.map((id, i) => {
            const active = currentStage === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`stage-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => selectStage(id)}
                onKeyDown={(e) => handleTabKeyDown(e, i)}
                className={`stage-tab relative flex min-h-11 flex-1 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors duration-150 ${
                  active
                    ? 'bg-raised text-ink'
                    : 'text-ink-3 hover:bg-raised/45 hover:text-ink-2'
                }`}
              >
                <span className={`font-mono text-xs tabular ${active ? 'text-lamp' : 'text-ink-3'}`}>
                  0{i + 1}
                </span>
                <span>{t(`demo.stages.${id}.name`)}</span>
              </button>
            );
          })}
        </div>

        {/* Tabpanel */}
        <div
          role="tabpanel"
          aria-labelledby={`stage-tab-${currentStage}`}
          className="mt-8 grid items-start gap-8 lg:grid-cols-12"
        >
          {/* Left: Phone preview */}
          <div className="flex justify-center lg:col-span-5">
            <PhoneFrame dim={isAsleep} hideClock={current.hideClock} timeLabel={current.timeLabel}>
              {!isAsleep ? (
                <SetupScreen
                  duration={durationMinutes}
                  onDuration={setDurationMinutes}
                  anchorEnabled={anchorEnabled}
                  onAnchor={setAnchorEnabled}
                  anchorTime={anchorTime}
                  onAnchorTime={setAnchorTime}
                  onStart={() => selectStage('latency')}
                />
              ) : (
                <div className="flex flex-1 flex-col justify-between bg-black px-5 pb-5 pt-8 text-center">
                  <div className="flex flex-1 flex-col items-center justify-center">
                    {currentStage === 'wake' ? (
                      <>
                        <span className="h-2 w-2 rounded-full bg-lamp shadow-[0_0_18px_rgba(224,160,96,0.8)]" aria-hidden="true" />
                        <p className="mt-4 font-display text-[42px] leading-none tracking-[-0.02em] text-ink tabular">
                          {clock(wake)}
                        </p>
                        <p className="mt-2 text-xs text-lamp">
                          {t('demo.phoneStatus.wake')} · {formatDuration(asleepDuration)}
                        </p>
                      </>
                    ) : (
                      <>
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                            currentStage === 'onset' || currentStage === 'sliding' ? 'bg-lamp' : 'bg-[#5b6375]'
                          }`}
                          aria-hidden="true"
                        />
                        <p className="mt-4 text-xs text-ink-2">
                          {t(`demo.phoneStatus.${currentStage}`)}
                        </p>
                      </>
                    )}

                    <button
                      type="button"
                      aria-expanded={showTelemetryHUD}
                      onClick={() => setShowTelemetryHUD((v) => !v)}
                      className="mt-3 inline-flex min-h-8 items-center rounded-lg px-3 text-xs text-ink-3 underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-ink"
                    >
                      {showTelemetryHUD ? t('demo.hideInspect') : t('demo.tapToInspect')}
                    </button>

                    <AnimatePresence>
                      {showTelemetryHUD && (
                        <motion.dl
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                          className="mt-4 w-full space-y-2 rounded-xl border border-line bg-[#0b0d14] p-3 text-left text-[11px]"
                        >
                          <div className="flex justify-between">
                            <dt className="text-ink-3">{t('demo.telemetry.breathingRate')}</dt>
                            <dd className="font-mono text-ink tabular">{current.breathingRate}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-ink-3">{t('demo.telemetry.cadenceStability')}</dt>
                            <dd className="font-mono text-ink tabular">{current.stability}</dd>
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
                    onClick={handleReset}
                    className="h-10 w-full rounded-xl border border-line text-xs text-ink-2 transition-colors duration-150 hover:border-line-strong hover:text-ink"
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
              <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-ink-2">
                  {t('demo.durationLabel')}:{' '}
                  <span className="font-mono text-ink tabular">{formatDuration(durationMinutes)}</span>
                </p>
                <span className="inline-flex items-center gap-2 text-xs text-ink-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      currentStage === 'onset' || currentStage === 'sliding' || currentStage === 'wake'
                        ? 'bg-lamp'
                        : 'bg-ink-3'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{current.sleepState}</span>
                </span>
              </div>

              <NightTimeline
                duration={durationMinutes}
                anchorEnabled={anchorEnabled}
                anchorTime={anchorTime}
                cursor={current.cursor}
                height={148}
                highlightWakeWindow={currentStage === 'sliding' || currentStage === 'wake'}
              />
            </div>

            {/* Active stage details */}
            <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-medium text-ink">
                  {t(`demo.stages.${currentStage}.name`)}
                </h3>
                <span className="font-mono text-xs text-ink-3 tabular">
                  {t('demo.phase', { n: current.step })}
                </span>
              </div>

              <p className="mt-2.5 max-w-xl leading-relaxed text-ink-2">
                {stageDescription}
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
                  <dd
                    className={`mt-1 font-mono text-sm tabular ${
                      currentStage === 'wake' ? 'text-lamp' : 'text-ink'
                    }`}
                  >
                    {current.elapsedSleepTime}
                  </dd>
                </div>
              </dl>

              {/* Comparison */}
              <div className="mt-6 border-t border-line pt-6">
                <p className="text-xs text-ink-3">{t('demo.telemetry.traditionalComparison')}</p>
                <ul role="list" className="mt-3 space-y-2 text-sm">
                  <li className="flex items-start gap-2.5 text-ink-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3" aria-hidden="true" />
                    <span>
                      {t('demo.telemetry.tradAlarmLoss', {
                        duration: formatDuration(durationMinutes),
                        fixedWake: clock(durationMinutes),
                      })}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 text-ink">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lamp" aria-hidden="true" />
                    <span>
                      {anchorHit
                        ? t('demo.telemetry.onsetCapped', {
                            anchor: anchorTime,
                            asleep: formatDuration(asleepDuration),
                          })
                        : t('demo.telemetry.onsetGuaranteed', {
                            wake: clock(wake),
                            asleep: formatDuration(asleepDuration),
                          })}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Step controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => selectStage(STAGE_KEYS[Math.max(0, stageIdx - 1)])}
                    disabled={stageIdx === 0}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-raised px-3.5 text-sm text-ink ring-1 ring-line-strong transition-colors duration-150 hover:bg-[#222735] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    <span>{t('demo.prev')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectStage(STAGE_KEYS[Math.min(STAGE_KEYS.length - 1, stageIdx + 1)])}
                    disabled={stageIdx === STAGE_KEYS.length - 1}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-lamp px-4 text-sm font-medium text-lamp-ink transition-colors duration-150 hover:bg-lamp-hover disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>{t('demo.next')}</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                {stageIdx > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-10 px-2 text-sm text-ink-3 transition-colors duration-150 hover:text-ink"
                  >
                    {t('demo.reset')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
