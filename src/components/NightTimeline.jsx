import { useTranslation } from 'react-i18next';

// One night, measured in minutes after getting into bed at 23:30.
export const BED_MINUTE = 23 * 60 + 30;
export const ONSET_MINUTE = 14;
export const WAKE_WINDOW_MINUTES = 15;

export function clock(m) {
  const total = (BED_MINUTE + Math.round(m)) % 1440;
  const h = Math.floor(total / 60);
  const min = total % 60;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

export function minutesAfterBed(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return (h * 60 + m - BED_MINUTE + 1440) % 1440;
}

export function wakeMinute(duration, anchorEnabled, anchorTime) {
  const natural = ONSET_MINUTE + duration;
  if (!anchorEnabled) return natural;
  return Math.min(natural, minutesAfterBed(anchorTime));
}

// Plausible stage path: roughly 90-minute cycles, deep sleep front-loaded,
// light sleep through the last stretch so the wake lands in light sleep.
function stagePath(onset, wake) {
  const pts = [
    [0, 0],
    [onset, 0],
    [onset, 1],
  ];
  const span = Math.max(30, wake - onset);
  const cycles = Math.max(1, Math.round(span / 90));
  const len = span / cycles;
  for (let i = 0; i < cycles; i++) {
    const start = onset + i * len;
    const deepShare = Math.max(0.06, 0.4 - i * 0.09);
    const a = start + len * 0.2;
    const b = Math.min(wake - WAKE_WINDOW_MINUTES - 4, a + len * deepShare);
    if (b > a + 4) {
      pts.push([a, 1], [a, 2], [b, 2], [b, 1]);
    }
    if (i < cycles - 1) {
      const r = start + len * 0.9;
      const rEnd = start + len * 0.97;
      if (rEnd < wake - WAKE_WINDOW_MINUTES) {
        pts.push([r, 1], [r, 0.5], [rEnd, 0.5], [rEnd, 1]);
      }
    }
  }
  pts.push([wake, 1], [wake, 0]);
  return pts;
}

const LEVEL_Y = (level) => 12 + level * 38; // 0..100 viewBox

export default function NightTimeline({
  duration = 450,
  anchorEnabled = true,
  anchorTime = '08:00',
  cursor = null,
  height = 132,
  showLegend = true,
  compact = false,
  highlightWakeWindow = false,
}) {
  const { t } = useTranslation();
  const onset = ONSET_MINUTE;
  const anchor = minutesAfterBed(anchorTime);
  const wake = wakeMinute(duration, anchorEnabled, anchorTime);
  const anchorHit = anchorEnabled && ONSET_MINUTE + duration > anchor;
  const end = Math.max(wake, anchorEnabled ? anchor : 0) + 16;
  const x = (m) => (m / end) * 100;

  const wakeWindowStart = Math.max(onset, wake - WAKE_WINDOW_MINUTES);

  const pts = stagePath(onset, wake);
  const prePath = `M0 ${LEVEL_Y(0)} L${x(onset).toFixed(3)} ${LEVEL_Y(0)}`;
  const asleepPath = pts
    .filter(([m]) => m >= onset)
    .map(([m, l], i) => `${i === 0 ? 'M' : 'L'}${x(m).toFixed(3)} ${LEVEL_Y(l)}`)
    .join(' ');

  const ticks = compact
    ? [0, wake]
    : (() => {
        const list = [];
        for (let m = 30; m < end - 24; m += 120) list.push(m);
        return list;
      })();

  const rows = [
    { key: 'awake', level: 0 },
    { key: 'light', level: 1 },
    { key: 'deep', level: 2 },
  ];

  return (
    <div>
      <div className="flex gap-3">
        {/* Row labels */}
        {!compact && (
          <div className="relative w-12 shrink-0" style={{ height }} aria-hidden="true">
            {rows.map((r) => (
              <span
                key={r.key}
                className="absolute left-0 -translate-y-1/2 text-[11px] text-ink-3"
                style={{ top: `${LEVEL_Y(r.level)}%` }}
              >
                {t(`timeline.${r.key}`)}
              </span>
            ))}
          </div>
        )}

        {/* Plot */}
        <div className="relative flex-1" style={{ height: height + 22 }}>
          <div className="absolute inset-x-0 top-0" style={{ height }}>
            {/* Latency gap, hatched */}
            <div
              className="absolute top-0 bottom-0 rounded-[2px]"
              style={{
                left: 0,
                width: `${x(onset)}%`,
                backgroundImage:
                  'repeating-linear-gradient(135deg, rgb(238 240 245 / 0.11) 0 1px, transparent 1px 6px)',
              }}
              aria-hidden="true"
            />

            {/* 15-minute light-sleep wake window */}
            <div
              className={`absolute top-0 bottom-0 rounded-[2px] transition-colors duration-300 ${
                highlightWakeWindow ? 'bg-lamp/22 ring-1 ring-lamp/45' : 'bg-lamp/10'
              }`}
              style={{
                left: `${x(wakeWindowStart)}%`,
                width: `${Math.max(0.8, x(wake) - x(wakeWindowStart))}%`,
              }}
              aria-hidden="true"
            />

            <svg
              className="absolute inset-0 h-full w-full overflow-visible"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label={`${t('timeline.inBed')} ${clock(0)}, ${t('timeline.asleep')} ${clock(onset)}, ${t('timeline.wake')} ${clock(wake)}`}
            >
              {rows.map((r) => (
                <line
                  key={r.key}
                  x1="0"
                  x2="100"
                  y1={LEVEL_Y(r.level)}
                  y2={LEVEL_Y(r.level)}
                  stroke="rgb(238 240 245 / 0.06)"
                  vectorEffect="non-scaling-stroke"
                />
              ))}

              {/* Before sleep, quiet dashed */}
              <path
                d={prePath}
                fill="none"
                stroke="#838ca1"
                strokeWidth="1.25"
                strokeDasharray="2 3"
                vectorEffect="non-scaling-stroke"
              />

              {/* Asleep */}
              <path
                d={asleepPath}
                fill="none"
                stroke="#d5d9e3"
                strokeWidth="1.5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />

              {/* Latest wake time */}
              {anchorEnabled && (
                <line
                  x1={x(anchor)}
                  x2={x(anchor)}
                  y1="-4"
                  y2="100"
                  stroke={anchorHit ? '#e0a060' : '#838ca1'}
                  strokeWidth={anchorHit ? '1.5' : '1'}
                  strokeDasharray="3 3"
                  vectorEffect="non-scaling-stroke"
                />
              )}

              {/* Wake */}
              <line
                x1={x(wake)}
                x2={x(wake)}
                y1="0"
                y2="100"
                stroke="#eef0f5"
                strokeOpacity="0.65"
                vectorEffect="non-scaling-stroke"
              />

              {/* Onset tick, the signature */}
              <line
                x1={x(onset)}
                x2={x(onset)}
                y1="-8"
                y2="100"
                stroke="#e0a060"
                strokeWidth="1.75"
                vectorEffect="non-scaling-stroke"
              />

              {cursor !== null && (
                <line
                  x1={x(cursor)}
                  x2={x(cursor)}
                  y1="-4"
                  y2="100"
                  stroke="#eef0f5"
                  strokeWidth="1.25"
                  vectorEffect="non-scaling-stroke"
                  style={{ transition: 'all 350ms cubic-bezier(0.2,0,0,1)' }}
                />
              )}
            </svg>

            {/* Onset tick label */}
            <span
              className="absolute -top-5 whitespace-nowrap font-mono text-[11px] text-lamp tabular"
              style={{ left: `calc(${x(onset)}% + 5px)` }}
              aria-hidden="true"
            >
              +{onset}m
            </span>

            {/* Wake window label when highlighted */}
            {!compact && highlightWakeWindow && (
              <span
                className="absolute -top-6 -translate-x-full whitespace-nowrap pr-1 font-mono text-[11px] text-lamp tabular"
                style={{ left: `${x(wake)}%` }}
                aria-hidden="true"
              >
                {t('timeline.wakeWindow')}
              </span>
            )}

            {cursor !== null && (
              <span
                className="absolute -top-[5px] h-2 w-2 -translate-x-1/2 rounded-full bg-ink ring-2 ring-deep transition-[left] duration-350 ease-night"
                style={{ left: `${x(cursor)}%` }}
                aria-hidden="true"
              />
            )}
          </div>

          {/* Hour axis */}
          <div className="absolute inset-x-0 bottom-0 h-4" aria-hidden="true">
            {ticks.map((m, idx) => (
              <span
                key={m}
                className={`absolute font-mono text-[11px] text-ink-3 tabular ${
                  compact && idx === 0
                    ? 'left-0'
                    : compact && idx === ticks.length - 1
                      ? '-translate-x-full'
                      : '-translate-x-1/2'
                }`}
                style={compact && idx === 0 ? undefined : { left: `${x(m)}%` }}
              >
                {clock(m)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {showLegend && (
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-4">
          <Figure label={t('timeline.inBed')} value={clock(0)} />
          <Figure label={t('timeline.asleep')} value={clock(onset)} accent />
          <Figure label={t('timeline.wake')} value={clock(wake)} />
          {anchorEnabled ? (
            <Figure
              label={t('timeline.latest')}
              value={clock(anchor)}
              accent={anchorHit}
              note={anchorHit ? t('timeline.anchorHit') : null}
            />
          ) : (
            <Figure
              label={t('timeline.wakeWindow')}
              value={`${clock(wakeWindowStart)}–${clock(wake)}`}
            />
          )}
        </dl>
      )}
    </div>
  );
}

function Figure({ label, value, accent = false, note = null }) {
  return (
    <div>
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className={`mt-1 font-mono text-sm tabular ${accent ? 'text-lamp' : 'text-ink'}`}>
        {value}
        {note && <span className="block font-sans text-[11px] text-lamp/90">{note}</span>}
      </dd>
    </div>
  );
}
