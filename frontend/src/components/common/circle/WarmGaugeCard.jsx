export default function WarmGaugeCard({
  title = "Popularity rate",
  value = "87",
  badge = "-2",
  percent = 72,
  description = "Your Rate has increased because of your recent update activity. Keep moving forward and get more points!",
  miniNote = "Learn insights how to manage all aspects of your startup",
  onActionClick
}) {
  const dashLength = 125;

  return (
    <div className="circle-peach-card p-7 flex flex-col justify-between h-full">
      <div>
        <span className="text-xs font-bold text-[#0E2342] uppercase tracking-wider">{title}</span>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-start">
            <span className="circle-stat-huge text-[#0E2342]">{value}</span>
            {badge && (
              <span className="text-xs font-bold text-[#1D4ED8] bg-white/90 px-2 py-0.5 rounded-full ml-1.5 mt-2 border border-[#C4D9F2]">
                {badge}
              </span>
            )}
          </div>

          <div className="relative w-28 h-16 flex items-end justify-center">
            <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#FFFFFF" strokeWidth="8" fill="none" strokeDasharray="125 125" strokeLinecap="round" />
              <circle cx="50" cy="50" r="40" stroke="#2F6FED" strokeWidth="8" fill="none" strokeDasharray={`${dashLength * (percent / 100)} 125`} strokeLinecap="round" />
            </svg>
            <span className="absolute bottom-1 w-2.5 h-2.5 rounded-full bg-[#0E2342]"></span>
          </div>
        </div>

        <p className="text-xs text-[#5E7594] leading-relaxed mt-2">
          {description}
        </p>
      </div>

      {miniNote && (
        <div className="bg-white/90 border border-[#C4D9F2] rounded-2xl p-3.5 flex items-center justify-between shadow-sm mt-4 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#E6F0FD] flex items-center justify-center text-[#0E2342] shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
            </span>
            <span className="text-[11px] font-semibold text-[#334B6B] leading-snug">
              {miniNote}
            </span>
          </div>
          <button
            onClick={onActionClick}
            className="w-8 h-8 rounded-full bg-[#0E2342] text-white flex items-center justify-center shrink-0 shadow-sm hover:bg-[#183868] transition cursor-pointer border-none"
          >
            <svg className="w-4 h-4 fill-current ml-0.5" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
