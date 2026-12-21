export default function RegionMapCard({
  title = "Targeting by region",
  country = "Poland",
  share = "23.03%",
  growth = "+4.7",
  footerText = "Global participants across 42 countries"
}) {
  return (
    <div className="circle-card flex flex-col justify-between relative overflow-hidden">
      <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">{title}</h3>
      
      {/*  */}
      <div className="relative w-full h-44 flex items-center justify-center my-2">
        <svg className="w-full h-full text-slate-200" viewBox="0 0 300 160" fill="currentColor">
          <circle cx="50" cy="50" r="1.5"/><circle cx="60" cy="45" r="1.5"/><circle cx="70" cy="55" r="1.5"/><circle cx="55" cy="65" r="1.5"/><circle cx="65" cy="70" r="1.5"/>
          <circle cx="85" cy="110" r="1.5"/><circle cx="90" cy="120" r="1.5"/><circle cx="95" cy="130" r="1.5"/>
          <circle cx="150" cy="50" r="1.5"/><circle cx="160" cy="45" r="1.5"/><circle cx="165" cy="55" r="1.5"/><circle cx="155" cy="65" r="1.5"/><circle cx="150" cy="95" r="1.5"/><circle cx="160" cy="115" r="1.5"/>
          <circle cx="210" cy="55" r="1.5"/><circle cx="225" cy="50" r="1.5"/><circle cx="240" cy="60" r="1.5"/><circle cx="220" cy="75" r="1.5"/><circle cx="235" cy="85" r="1.5"/>
          <circle cx="255" cy="125" r="1.5"/><circle cx="265" cy="130" r="1.5"/>
        </svg>

        {/*  */}
        <div className="absolute left-16 top-16 w-8 h-8 flex items-center justify-center">
          <span className="absolute w-8 h-8 rounded-full bg-blue-400/20" style={{ animation: 'pulse 2.5s infinite' }}></span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#2F6FED]"></span>
        </div>

        <div className="absolute right-14 bottom-8 w-8 h-8 flex items-center justify-center">
          <span className="absolute w-8 h-8 rounded-full bg-blue-400/20" style={{ animation: 'pulse 2.5s infinite' }}></span>
          <span className="w-2.5 h-2.5 rounded-full bg-[#2F6FED]"></span>
        </div>

        {/*  */}
        <div className="absolute top-6 right-8 bg-white rounded-xl p-2.5 shadow-lg border border-slate-100 flex items-center gap-2.5 z-10">
          <div className="w-6 h-4 rounded bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">
            {country.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-800">{country}</div>
            <div className="text-[10px] text-slate-400 font-semibold">{share} <span className="text-emerald-500 font-bold">{growth}</span></div>
          </div>
        </div>
      </div>

      <div className="text-[11px] text-slate-400 text-center font-medium border-t border-slate-100 pt-2">
        {footerText}
      </div>
    </div>
  );
}
