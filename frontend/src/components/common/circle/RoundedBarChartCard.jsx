export default function RoundedBarChartCard({
  title = "Finance Performance",
  metricValue = "12 841",
  metricSubtitle = "Monthly income",
  symbol = "$",
  bars = [
    { label: "DEC", value: 65 },
    { label: "JAN", value: 80 },
    { label: "FEB", value: 40 },
    { label: "MAR", value: 70 },
    { label: "APR", value: 90 },
    { label: "MAY", value: 55 }
  ]
}) {
  return (
    <div className="circle-card flex flex-col justify-between">
      <div>
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">{title}</h3>
        
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#0E2342] text-white flex items-center justify-center font-bold text-sm shadow-sm">
              {symbol}
            </span>
            <div>
              <div className="text-lg font-extrabold text-slate-900 tracking-tight">{metricValue}</div>
              <div className="text-[10px] text-slate-400 font-medium">{metricSubtitle}</div>
            </div>
          </div>
          <span className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </span>
        </div>
      </div>

      {/*  */}
      <div className="flex items-end justify-between gap-2 h-36 pt-4 border-t border-slate-100">
        {bars.map((bar, i) => (
          <div key={i} className="flex flex-col items-center gap-2 flex-1">
            <div className="w-3 h-24 bg-[#E6EEF8] rounded-full relative flex items-end">
              <div 
                className="w-3 bg-[#2F6FED] rounded-full transition-all duration-500" 
                style={{ height: `${Math.min(100, Math.max(10, bar.value))}%` }}
              ></div>
            </div>
            <span className="text-[9px] font-bold text-slate-400 circle-condensed">{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
