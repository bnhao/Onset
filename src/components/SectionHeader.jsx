export default function SectionHeader({ title, intro, className = '' }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <h2 className="font-display text-[32px] leading-[1.12] tracking-[-0.015em] text-balance text-ink sm:text-[44px] sm:leading-[1.08]">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">{intro}</p>}
    </div>
  );
}
