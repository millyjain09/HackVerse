import { useState, useEffect } from 'react';
import { Search, Calendar, MapPin, Users, Trophy, ArrowRight, Loader2, Clock, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const ExplorerPage = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [hackathons, setHackathons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHackathons = () => {
      api.get('/hackathons')
        .then(res => {
          setHackathons(res.data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Error fetching hackathons:", err);
          setIsLoading(false);
        });
    };

    fetchHackathons();

    const handleFocus = () => fetchHackathons();
    window.addEventListener('focus', handleFocus);
    window.addEventListener('codways:hackathons-updated', handleFocus);

    let channel;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('codways_hackathons_sync');
      channel.onmessage = () => fetchHackathons();
    }

    const intervalId = setInterval(fetchHackathons, 10000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('codways:hackathons-updated', handleFocus);
      if (channel) channel.close();
      clearInterval(intervalId);
    };
  }, []);

  const parseLocalDate = (value) => {
    if (!value) return null;
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
      const [y, m, d] = value.trim().split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    return new Date(value);
  };

  const getDynamicStatus = (startDate, endDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = parseLocalDate(startDate);
    const end = parseLocalDate(endDate);
    if (!start || !end) return 'Upcoming';
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    if (today < start) return 'Upcoming';
    if (today >= start && today <= end) return 'Ongoing';
    return 'Expired';
  };

  const formatDisplayDate = (start, end) => {
    if (!start || !end) return "Dates TBA";
    const sDate = parseLocalDate(start);
    const eDate = parseLocalDate(end);
    const sYear = sDate.getFullYear();
    const eYear = eDate.getFullYear();
    const sMonth = sDate.toLocaleString('default', { month: 'short' });
    const sDay = sDate.getDate();
    const eMonth = eDate.toLocaleString('default', { month: 'short' });
    const eDay = eDate.getDate();

    if (sYear === eYear) {
      const dateRange = sMonth === eMonth ? `${sMonth} ${sDay} - ${eDay}` : `${sMonth} ${sDay} - ${eMonth} ${eDay}`;
      return `${dateRange}, ${sYear}`;
    }
    return `${sMonth} ${sDay}, ${sYear} - ${eMonth} ${eDay}, ${eYear}`;
  };

  // Aggregate summary metrics for the common platform hero banner
  const openCount = hackathons.filter((h) => getDynamicStatus(h.startDate, h.endDate) !== 'Expired').length;

  // Filter hackathons by search query and selected track tag
  const filteredHackathons = hackathons.filter((hack) => {
    const query = searchQuery.toLowerCase().trim();
    const nameToSearch = hack.name || hack.title || '';
    const matchesTitle = nameToSearch.toLowerCase().includes(query);
    const matchesOverview = (hack.overview || '').toLowerCase().includes(query);
    const matchesTags = hack.tags && hack.tags.some(tag => tag.toLowerCase().includes(query));
    const matchesTagFilter = selectedTag === "All" || (hack.tags && hack.tags.includes(selectedTag));

    return (matchesTitle || matchesOverview || matchesTags) && matchesTagFilter;
  });

  // Include all matching hackathons in the "All Competitions" card grid, active/upcoming first
  const statusPriority = { Ongoing: 0, Upcoming: 1, Expired: 2 };
  const gridHackathons = [...filteredHackathons].sort((a, b) => {
    const pA = statusPriority[getDynamicStatus(a.startDate, a.endDate)] ?? 2;
    const pB = statusPriority[getDynamicStatus(b.startDate, b.endDate)] ?? 2;
    if (pA !== pB) return pA - pB;
    return new Date(b.updatedAt || b.startDate || 0) - new Date(a.updatedAt || a.startDate || 0);
  });

  const scrollToCompetitions = () => {
    document.getElementById('competitions-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 min-w-0 box-border">

      {/* Search & Track Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full min-w-0">
        <div className="relative w-full lg:w-[380px] shrink-0">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5E7594] z-10"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hackathons, tags or tracks..."
            aria-label="Search hackathons, tags or tracks"
            className="circle-input circle-input-search h-11 pl-11 pr-10 bg-white/90 border border-[#C4D9F2] shadow-sm text-sm text-[#0E2342] placeholder:text-[#5E7594] rounded-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#5E7594] hover:text-[#0E2342] hover:bg-[#E6F0FD] bg-transparent border-none cursor-pointer flex items-center justify-center transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Track Filter Chips with Wrap to prevent right-edge clipping */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto min-w-0">
          {['All', 'AI/ML', 'Cloud', 'Web3', 'Open Innovation'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border shrink-0 ${
                selectedTag === tag
                  ? 'bg-[#0E2342] text-white border-[#0E2342] shadow-sm font-bold'
                  : 'bg-white/85 text-[#334B6B] border-[#C4D9F2] hover:bg-white hover:border-[#9BBEE8] hover:text-[#0E2342]'
              }`}
            >
              {tag === 'All' ? 'All Tracks' : tag}
            </button>
          ))}
        </div>
      </div>

      {/* Common Banner for All Hackathons */}
      <div className="circle-hero-card p-8 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg relative overflow-hidden w-full box-border">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute right-24 -bottom-16 w-44 h-44 rounded-full bg-blue-300/15 blur-xl" />

        <div className="z-10 flex-1 min-w-0 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider mb-3">
            <span className="w-2 h-2 rounded-full bg-[#60A5FA] animate-pulse"></span>
            Innovation Sprints
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold m-0 leading-tight tracking-tight text-white">
            Explore Hackathons &amp; Competitions
          </h2>

          <p className="text-xs sm:text-sm text-blue-100/90 mt-2 mb-4 leading-relaxed line-clamp-2">
            Discover active and upcoming innovation challenges, form your squad, submit working builds, and earn verified jury evaluations &amp; certificates.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="px-3 py-1.5 h-8 rounded-full bg-white text-[#0E2342] shadow-sm inline-flex items-center gap-2 font-bold shrink-0 leading-none">
              <Trophy size={14} className="text-[#2F6FED] shrink-0" />
              <span>{hackathons.length} Total Competitions</span>
            </span>
            <span className="px-3 py-1.5 h-8 rounded-full bg-white/15 text-blue-50 inline-flex items-center gap-2 shrink-0 leading-none">
              <Clock size={13} className="shrink-0" />
              <span>{openCount} Active / Upcoming</span>
            </span>
            <span className="px-3 py-1.5 h-8 rounded-full bg-white/15 text-blue-50 inline-flex items-center gap-2 shrink-0 leading-none">
              <Users size={13} className="shrink-0" />
              <span>Solo &amp; Squad Tracks</span>
            </span>
          </div>
        </div>

        <div className="z-10 flex flex-col items-start md:items-end justify-center gap-3 shrink-0 flex-shrink-0 whitespace-nowrap w-full md:w-auto mt-4 md:mt-0">
          <span className="text-xs font-semibold text-blue-100 flex items-center gap-2 shrink-0 whitespace-nowrap">
            <Calendar size={13} className="shrink-0" />
            <span>Select a card below for full details</span>
          </span>
          <button
            type="button"
            onClick={scrollToCompetitions}
            className="w-full md:w-auto px-6 py-3 rounded-full bg-white text-[#0E2342] text-xs font-extrabold tracking-wide shadow-md hover:bg-[#E6F0FD] hover:-translate-y-0.5 transition-all inline-flex items-center justify-center gap-2 cursor-pointer border-none shrink-0 whitespace-nowrap group"
          >
            <span>BROWSE COMPETITIONS</span>
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        </div>
      </div>

      {/* Grid Header with Exact Count */}
      <div id="competitions-grid" className="flex items-center justify-between pt-1">
        <h3 className="text-lg font-extrabold text-[#0E2342] tracking-tight m-0">
          All Competitions ({gridHackathons.length})
        </h3>
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center items-center">
          <Loader2 size={36} className="animate-spin text-[#2F6FED]" />
        </div>
      ) : gridHackathons.length === 0 ? (
        <div className="circle-card text-center py-12 px-6">
          <p className="text-sm font-semibold text-[#5E7594] m-0">No competitions found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch w-full min-w-0">
          {gridHackathons.map((hack) => {
            const dynamicStatus = getDynamicStatus(hack.startDate, hack.endDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const isRegistrationClosed = hack.registrationDeadline ? today > new Date(hack.registrationDeadline) : false;
            const isExpiredOrClosed = dynamicStatus === 'Expired' || isRegistrationClosed;

            return (
              <div
                key={hack._id || hack.id}
                className="circle-card flex flex-col justify-between h-full p-[24px] gap-[20px]"
              >
                <div className="flex flex-col gap-[14px]">
                  {/* Top Row: Status only */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`circle-chip ${
                        dynamicStatus === 'Ongoing'
                          ? 'circle-chip-peach'
                          : dynamicStatus === 'Upcoming'
                            ? 'circle-chip-mint'
                            : 'circle-chip-sky'
                      }`}
                    >
                      {dynamicStatus}
                    </span>
                  </div>

                  {/* Title & Overview */}
                  <div>
                    <h4 className="text-[16.5px] font-extrabold text-[#0E2342] m-0 mb-[6px] leading-snug line-clamp-1">
                      {hack.name || hack.title}
                    </h4>
                    <p className="text-[12.5px] text-[#5E7594] line-clamp-2 m-0 leading-[1.55]">
                      {hack.overview || 'Join developers, designers, and innovators to build working software.'}
                    </p>
                  </div>

                  {/* Tags */}
                  {hack.tags && hack.tags.length > 0 && (
                    <div className="flex flex-wrap gap-[6px]">
                      {hack.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-[3px] rounded-full bg-[#E8F1FD] text-[#1D4ED8] text-[11px] font-semibold leading-tight"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Spacious Info Box (Schedule, Venue, Team Size, Deadline, Prize Pool) */}
                  <div className="p-[16px] rounded-2xl bg-white/85 border border-[#D4E1F1] text-xs flex flex-col gap-[12px]">
                    <div className="grid grid-cols-[1.15fr_0.85fr] gap-x-[14px] gap-y-[12px]">
                      <div className="flex flex-col gap-[4px] min-w-0">
                        <span className="flex items-center gap-1.5 text-[11px] text-[#5E7594] leading-tight">
                          <Calendar size={12} className="shrink-0 text-[#2F6FED]" /> Schedule
                        </span>
                        <span className="font-semibold text-[12px] text-[#0E2342] truncate leading-tight">
                          {formatDisplayDate(hack.startDate, hack.endDate)}
                        </span>
                      </div>

                      <div className="flex flex-col gap-[4px] min-w-0">
                        <span className="flex items-center gap-1.5 text-[11px] text-[#5E7594] leading-tight">
                          <MapPin size={12} className="shrink-0 text-[#2F6FED]" /> Venue
                        </span>
                        <span className="font-semibold text-[12px] text-[#0E2342] truncate leading-tight">
                          {hack.location || hack.mode || "Online"}
                        </span>
                      </div>

                      <div className="flex flex-col gap-[4px] min-w-0">
                        <span className="flex items-center gap-1.5 text-[11px] text-[#5E7594] leading-tight">
                          <Users size={12} className="shrink-0 text-[#2F6FED]" /> Team Size
                        </span>
                        <span className="font-semibold text-[12px] text-[#0E2342] truncate leading-tight">
                          {hack.teamSize || "1-4 Members"}
                        </span>
                      </div>

                      <div className="flex flex-col gap-[4px] min-w-0">
                        <span className="flex items-center gap-1.5 text-[11px] text-[#5E7594] leading-tight">
                          <Clock size={12} className={`shrink-0 ${isRegistrationClosed ? "text-red-500" : "text-[#2F6FED]"}`} /> Deadline
                        </span>
                        <span className={`font-semibold text-[12px] truncate leading-tight ${isRegistrationClosed ? 'text-red-600 font-bold' : 'text-[#0E2342]'}`}>
                          {isRegistrationClosed ? 'Closed' : (hack.registrationDeadline ? new Date(hack.registrationDeadline).toLocaleDateString() : 'Open')}
                        </span>
                      </div>
                    </div>

                    {/* Prize Pool row inside the info box */}
                    <div className="pt-[12px] border-t border-[#E6EEF8] flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11.5px] text-[#5E7594]">
                        <Trophy size={13} className="text-[#2F6FED] shrink-0" /> Prize Pool
                      </span>
                      <span className="font-extrabold text-[#0E2342] text-[13.5px] truncate">
                        {hack.prize || "$10,000 USD"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Button: Disabled/Secondary for expired/closed, Primary for open */}
                {isExpiredOrClosed ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/participant/hackathon/${hack._id || hack.id}`)}
                    className="circle-btn-secondary-disabled w-full py-[11px] px-[20px] !min-h-[44px] text-[13px] font-bold group"
                  >
                    <span>View Details</span>
                    <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform text-[#5E7594]" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(`/participant/hackathon/${hack._id || hack.id}`)}
                    className="circle-btn-primary w-full py-[11px] px-[20px] !min-h-[44px] text-[13px] font-bold group"
                  >
                    <span>View Details &amp; Apply</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default ExplorerPage;
