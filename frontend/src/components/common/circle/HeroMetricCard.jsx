export default function HeroMetricCard({
  title = "Visits for today",
  value = "824",
  stats = [
    { label: "Popularity", value: "93", icon: "star" },
    { label: "General rate", value: "4.7", icon: "trend" }
  ],
  onCtaClick,
  ctaText = "VIEW FULL STATISTIC >"
}) {
  return (
    <div className="circle-hero-card p-7 text-white relative flex flex-col justify-between overflow-hidden min-h-[285px]">
      <div className="z-10 max-w-[280px]">
        <span className="text-xs font-semibold tracking-wider text-blue-200 uppercase">{title}</span>
        <div className="circle-stat-huge my-2">{value}</div>

        <div className="flex items-center gap-5 mt-4 text-xs font-medium">
          {stats.map((s, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center">
                {s.icon === "star" ? (
                  <svg className="w-3.5 h-3.5 fill-amber-300" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                ) : (
                  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /></svg>
                )}
              </span>
              <div>
                <div className="text-[10px] text-blue-200 leading-tight">{s.label}</div>
                <div className="font-bold text-sm">{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute right-4 bottom-1 w-64 h-64 pointer-events-none select-none z-0 opacity-85 hidden sm:block">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle cx="130" cy="115" r="45" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.45" />
          <ellipse cx="120" cy="95" rx="14" ry="18" fill="#60A5FA" />
          <circle cx="120" cy="65" r="12" fill="#E0EEFF" />
          <path d="M110,62 Q120,50 130,62 Q125,58 115,58 Z" fill="#1D4ED8" />
          <line x1="60" y1="140" x2="160" y2="140" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <line x1="80" y1="140" x2="70" y2="185" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="140" y1="140" x2="150" y2="185" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M85,138 L115,138 L110,120 L90,120 Z" fill="#FFFFFF" />
          <rect x="83" y="137" width="34" height="3" rx="1" fill="#FFFFFF" />
          <circle cx="95" cy="70" r="10" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="2,3" />
          <circle cx="95" cy="70" r="4" fill="#93C5FD" />
        </svg>
      </div>

      {ctaText && (
        <button
          onClick={onCtaClick}
          className="circle-notched-cta self-end z-10"
        >
          {ctaText}
        </button>
      )}
    </div>
  );
}
