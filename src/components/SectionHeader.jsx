export default function SectionHeader({ label, title, intro, className = '' }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <p className="text-sm text-ink-3">{label}</p>
      <h2 className="mt-3 font-display text-[32px] leading-[1.15] tracking-[-0.01em] text-balance text-ink sm:text-[44px] sm:leading-[1.1]">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">{intro}</p>}
    </div>
  );
}
