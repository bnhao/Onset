import { useTranslation } from 'react-i18next';

export const PRESETS = [
  { label: '6h', minutes: 360 },
  { label: '7h', minutes: 420 },
  { label: '7h 30', minutes: 450 },
  { label: '8h', minutes: 480 },
  { label: '8h 30', minutes: 510 },
];

export const ANCHOR_OPTIONS = ['07:00', '07:30', '08:00', '08:30'];

export function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function PhoneFrame({
  children,
  dim = false,
  hideClock = false,
  timeLabel = '23:30',
  className = '',
}) {
  return (
    <div
      className={`relative aspect-[9/19] w-full max-w-[308px] rounded-[48px] bg-[#15171d] p-2 shadow-[0_32px_64px_-24px_rgba(0,0,0,0.85)] ring-1 ring-line-strong ${className}`}
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[40px] bg-black">
        <div
          className="absolute left-1/2 top-3 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-[#0a0a0a]"
          aria-hidden="true"
        />
        <div
          className={`relative z-0 flex h-8 items-center justify-between px-7 pt-3 font-mono text-[11px] tabular transition-colors duration-300 ease-night ${
            dim ? 'text-[#5b6375]' : 'text-ink-3'
          }`}
        >
          <span aria-hidden={hideClock || undefined} className={`transition-opacity duration-300 ${hideClock ? 'opacity-0' : 'opacity-100'}`}>
            {hideClock ? '' : timeLabel}
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label="Airplane mode"
          >
            <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
          </svg>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SetupScreen({
  duration,
  onDuration,
  anchorEnabled,
  onAnchor,
  anchorTime,
  onAnchorTime,
  onStart,
  interactive = true,
}) {
  const { t } = useTranslation();
  const tab = interactive ? undefined : -1;

  const cycleAnchorTime = () => {
    if (!onAnchorTime) return;
    const idx = ANCHOR_OPTIONS.indexOf(anchorTime);
    const next = ANCHOR_OPTIONS[(idx + 1) % ANCHOR_OPTIONS.length];
    onAnchorTime(next);
    if (!anchorEnabled) onAnchor?.(true);
  };

  return (
    <div className="flex flex-1 flex-col justify-between px-5 pb-5 pt-8">
      <div>
        <p className="text-xs text-ink-3">{t('demo.setupTitle')}</p>

        {/* Duration */}
        <div className="mt-5">
          <p className="text-xs text-ink-2">{t('demo.durationLabel')}</p>
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              tabIndex={tab}
              aria-label="Decrease target sleep by 15 minutes"
              onClick={() => onDuration?.(Math.max(300, duration - 15))}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-raised text-ink-2 transition-colors duration-150 hover:text-ink"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            </button>
            <span className="font-mono text-[32px] leading-none tracking-[-0.02em] text-ink tabular">
              {formatDuration(duration)}
            </span>
            <button
              type="button"
              tabIndex={tab}
              aria-label="Increase target sleep by 15 minutes"
              onClick={() => onDuration?.(Math.min(600, duration + 15))}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-raised text-ink-2 transition-colors duration-150 hover:text-ink"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-5 gap-1">
            {PRESETS.map((p) => {
              const on = duration === p.minutes;
              return (
                <button
                  key={p.minutes}
                  type="button"
                  tabIndex={tab}
                  aria-pressed={on}
                  onClick={() => onDuration?.(p.minutes)}
                  className={`min-h-7 rounded-md px-1 text-center font-mono text-[11px] tabular transition-colors duration-150 ${
                    on ? 'bg-raised text-ink ring-1 ring-line-strong' : 'text-ink-3 hover:text-ink-2'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Latest wake time */}
        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <span id="phone-anchor-label" className="text-xs text-ink">
              {t('demo.circadianAnchorLabel')}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                tabIndex={tab}
                onClick={cycleAnchorTime}
                aria-label={t('demo.cycleAnchorAria', { time: anchorTime })}
                className={`min-h-7 rounded-md px-2 font-mono text-xs tabular ring-1 transition-colors duration-150 ${
                  anchorEnabled
                    ? 'bg-raised text-ink ring-line-strong hover:bg-[#222735]'
                    : 'text-ink-3 ring-line hover:text-ink-2'
                }`}
              >
                {anchorTime}
              </button>
              <button
                type="button"
                role="switch"
                tabIndex={tab}
                aria-checked={anchorEnabled}
                aria-labelledby="phone-anchor-label"
                onClick={() => onAnchor?.(!anchorEnabled)}
                className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors duration-150 ${
                  anchorEnabled ? 'bg-lamp' : 'bg-raised ring-1 ring-line-strong'
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full transition-transform duration-150 ease-night ${
                    anchorEnabled ? 'translate-x-5 bg-lamp-ink' : 'translate-x-1 bg-ink-2'
                  }`}
                />
              </button>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-ink-3">
            {anchorEnabled ? t('demo.anchorActive', { time: anchorTime }) : t('demo.anchorOff')}
          </p>
        </div>

        {/* Sensor status */}
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-[11px] text-ink-3">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-positive" aria-hidden="true" />
            <span>{t('demo.hardwareStatus')}</span>
          </span>
          <span className="font-mono tabular">16 br/min</span>
        </div>
      </div>

      <button
        type="button"
        tabIndex={tab}
        onClick={onStart}
        className="h-11 w-full rounded-[18px] bg-lamp text-sm font-medium text-lamp-ink transition-[background-color,transform] duration-150 hover:bg-lamp-hover active:scale-[0.98]"
      >
        {t('demo.startSleepBtn')}
      </button>
    </div>
  );
}
