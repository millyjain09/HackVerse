export default function RankedListCard({
  title = "TOP performers",
  items = [],
  actionText = "View All Teams →",
  onActionClick
}) {
  return (
    <div className="circle-card flex flex-col justify-between">
      <div>
        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">{title}</h3>
        
        <div className="flex flex-col divide-y divide-slate-100">
          {items.map((item, idx) => (
            <div key={item.id || idx} className="py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {item.avatar ? (
                  <img className="w-9 h-9 rounded-full object-cover" src={item.avatar} alt={item.name}/>
                ) : (
                  <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                    {item.name?.charAt(0) || "U"}
                  </div>
                )}
                <div>
                  <div className="text-xs font-bold text-slate-900">{item.name}</div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                    <span>{item.subtitle || "Online"}</span>
                    {item.online && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>}
                  </div>
                </div>
              </div>
              <span className={`circle-chip ${idx % 2 === 0 ? "circle-chip-peach" : "circle-chip-sky"}`}>
                {item.badge || item.score || "4.5"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {actionText && (
        <div className="pt-2 text-center border-t border-slate-100 mt-2">
          <button 
            onClick={onActionClick}
            className="text-xs font-bold text-[#2F6FED] hover:underline cursor-pointer bg-transparent border-none"
          >
            {actionText}
          </button>
        </div>
      )}
    </div>
  );
}
