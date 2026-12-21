import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { 
  Plus, Search, LayoutGrid, List, SlidersHorizontal, 
  MoreVertical, Users, Award, Trophy, 
  ArrowRight, Zap
} from "lucide-react";
import { getDashboardData } from "../../services/dashboardAPI";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    getDashboardData().then((res) => {
      if (mounted) {
        setData(res);
      }
    });
    return () => { mounted = false; };
  }, []);

  const totalUsers = data?.stats?.find(s => s.title === 'Total Users')?.value || 120;
  const totalHackathons = data?.stats?.find(s => s.title === 'Hackathons')?.value || 8;
  const totalTeams = data?.stats?.find(s => s.title === 'Teams')?.value || 24;
  const totalJudges = data?.stats?.find(s => s.title === 'Judges')?.value || 6;

  // Real or formatted hackathons list
  const rawHackathons = data?.hackathons && data.hackathons.length > 0 ? data.hackathons : [
    {
      _id: '1',
      name: 'JavaScript Essentials',
      category: 'Web Development',
      status: 'Ongoing',
      participantsCount: 120,
      materialsCount: 15,
      description: 'In this course and sprint, you will learn web front-end development through the development of applications that run on a single browser.',
      instructor: 'David Wallace',
      progress: { done: 12, active: 2, pending: 8 }
    },
    {
      _id: '2',
      name: 'Cloud Native & DevOps',
      category: 'Infrastructure',
      status: 'Ongoing',
      participantsCount: 48,
      materialsCount: 10,
      description: 'Develop high-scale cloud infrastructure, configure distributed microservices, and deploy resilient CI/CD pipelines.',
      instructor: 'John Doe',
      progress: { done: 8, active: 4, pending: 6 }
    },
    {
      _id: '3',
      name: 'Problem Solving Algorithms',
      category: 'Algorithms',
      status: 'Ongoing',
      participantsCount: 120,
      materialsCount: 15,
      description: 'Advanced dynamic programming, graph theory, and algorithmic optimization challenges.',
      instructor: 'Sarah Connor',
      progress: { done: 10, active: 3, pending: 7 },
      outline: 'peach'
    },
    {
      _id: '4',
      name: 'Front End Fundamentals',
      category: 'UI/UX',
      status: 'Upcoming',
      participantsCount: 120,
      materialsCount: 15,
      description: 'Master component architecture, responsive glassmorphism, and performance-first interfaces.',
      instructor: 'Alex Rivera',
      progress: { done: 4, active: 6, pending: 10 }
    },
    {
      _id: '5',
      name: 'Full Stack JavaScript',
      category: 'Full Stack',
      status: 'Ongoing',
      participantsCount: 120,
      materialsCount: 15,
      description: 'End-to-end full stack architecture with real-time websocket integrations and MongoDB.',
      instructor: 'Elena Rostova',
      progress: { done: 14, active: 1, pending: 5 }
    },
    {
      _id: '6',
      name: 'Learning Soft Skills & Leadership',
      category: 'Career',
      status: 'Upcoming',
      participantsCount: 120,
      materialsCount: 15,
      description: 'Effective engineering leadership, pitch deck presentations, and collaborative sprint management.',
      instructor: 'Marcus Vance',
      progress: { done: 6, active: 4, pending: 8 }
    },
    {
      _id: '7',
      name: 'PHP & Modern Backend',
      category: 'Backend',
      status: 'Ongoing',
      participantsCount: 120,
      materialsCount: 15,
      description: 'Secure enterprise RESTful API services, caching strategies, and database indexing.',
      instructor: 'David Wallace',
      progress: { done: 9, active: 5, pending: 6 }
    },
    {
      _id: '8',
      name: 'Intro to React & JS',
      category: 'Frontend',
      status: 'Upcoming',
      participantsCount: 120,
      materialsCount: 15,
      description: 'Modern state machines, React 19 concurrent features, and interactive generative web UIs.',
      instructor: 'Grace Hopper',
      progress: { done: 3, active: 8, pending: 9 },
      outline: 'peach'
    },
    {
      _id: '9',
      name: 'SQL & Database Essentials',
      category: 'Database',
      status: 'Ongoing',
      participantsCount: 120,
      materialsCount: 15,
      description: 'Relational data modeling, schema optimization, and ACID compliant transaction engineering.',
      instructor: 'Ken Thompson',
      progress: { done: 11, active: 2, pending: 7 }
    }
  ];

  // Filter hackathons if search applied
  const filteredHackathons = rawHackathons.filter(h => 
    h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (h.category && h.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const flagshipLeft = filteredHackathons[0] || rawHackathons[0];
  const flagshipRight = filteredHackathons[1] || rawHackathons[1];
  const gridHackathons = filteredHackathons.slice(2);

  // Gradient helper based on index
  const getThumbGradient = (idx) => {
    const gradients = [
      'card-thumb-orange',
      'card-thumb-sky',
      'card-thumb-emerald',
      'card-thumb-pink',
      'card-thumb-purple',
      'card-thumb-yellow',
      'card-thumb-sky'
    ];
    return gradients[idx % gradients.length];
  };

  return (
    <div className="flex flex-col gap-6 w-full">

      {/* ================= TOP DASHBOARD HEADER ================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <div className="text-xs font-bold text-[#5E7594] uppercase tracking-wider mb-1">Dashboard</div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0E2342] flex items-center gap-2 m-0 tracking-tight">
            <span className="text-[#2F6FED] cursor-pointer" onClick={() => navigate('/admin')}>←</span> Hackathons &amp; Sprints
          </h1>
        </div>

        {/* View Switchers, Search & Action Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Search */}
          <div className="relative flex-grow sm:flex-grow-0" style={{ minWidth: '180px' }}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5E7594]" size={15} />
            <input 
              type="text" 
              placeholder="Search sprints..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search sprints"
              className="circle-input circle-input-search"
              style={{ paddingLeft: '38px', height: '38px', fontSize: '12.5px' }}
            />
          </div>

          {/* View Toggles (Grid / List / Filter) */}
          <div className="flex items-center gap-1 bg-white/85 p-1 rounded-full border border-[#C4D9F2] backdrop-blur-sm">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-full border-0 cursor-pointer transition ${viewMode === 'grid' ? 'bg-[#0E2342] text-white shadow-sm' : 'bg-transparent text-[#5E7594] hover:text-[#0E2342]'}`}
              title="Grid View"
            >
              <LayoutGrid size={16} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-full border-0 cursor-pointer transition ${viewMode === 'list' ? 'bg-[#0E2342] text-white shadow-sm' : 'bg-transparent text-[#5E7594] hover:text-[#0E2342]'}`}
              title="List View"
            >
              <List size={16} />
            </button>
            <button 
              onClick={() => navigate('/admin/hackathons')}
              className="p-1.5 rounded-full border-0 bg-transparent text-[#5E7594] hover:text-[#0E2342] cursor-pointer transition"
              title="Filter Options"
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>

          {/* Primary Create Button */}
          <button 
            onClick={() => navigate('/admin/hackathons')}
            className="circle-btn-primary"
            style={{ height: '38px', padding: '0 18px', fontSize: '13px' }}
          >
            <Plus size={16} /> CREATE HACKATHON
          </button>
        </div>
      </div>

      {/* ================= PLATFORM METRICS SUMMARY STRIP ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="circle-card p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E6F0FD] text-[#0E2342] flex items-center justify-center font-bold">
            <Users size={18} />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[#0E2342] leading-none">{totalUsers}</div>
            <div className="text-[11px] font-bold text-[#5E7594] uppercase mt-0.5">Enrolled Hackers</div>
          </div>
        </div>

        <div className="circle-card p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E0EEFF] text-[#1D4ED8] flex items-center justify-center font-bold">
            <Trophy size={18} />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[#0E2342] leading-none">{totalHackathons}</div>
            <div className="text-[11px] font-bold text-[#5E7594] uppercase mt-0.5">Active Events</div>
          </div>
        </div>

        <div className="circle-card p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center font-bold">
            <Zap size={18} />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[#0E2342] leading-none">{totalTeams}</div>
            <div className="text-[11px] font-bold text-[#5E7594] uppercase mt-0.5">Assembled Squads</div>
          </div>
        </div>

        <div className="circle-card p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center font-bold">
            <Award size={18} />
          </div>
          <div>
            <div className="text-xl font-extrabold text-[#0E2342] leading-none">{totalJudges}</div>
            <div className="text-[11px] font-bold text-[#5E7594] uppercase mt-0.5">Jury Mentors</div>
          </div>
        </div>
      </div>

      {/* ================= ROW 1: TWO FEATURED HIGHLIGHT CARDS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Left Highlight Card — Flagship Hackathon */}
        {flagshipLeft && (
          <div className="circle-card p-5 lg:p-6 flex flex-col justify-between cursor-pointer" onClick={() => navigate(`/admin/hackathons/${flagshipLeft._id}`)}>
            <div>
              <div className="flex items-start gap-4 mb-4">
                {/* Vibrant Gradient Thumbnail */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl card-thumb-pink flex-shrink-0 shadow-md flex items-center justify-center text-white">
                  <Trophy size={32} />
                </div>

                {/* Content Header & Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#5E7594]">
                      <span>{flagshipLeft.participantsCount || 120} Trainees</span>
                      <span>•</span>
                      <span>{flagshipLeft.materialsCount || 15} Materials</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
                      <MoreVertical size={14} className="text-[#5E7594]" />
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0E2342] leading-snug mb-1 truncate">
                    {flagshipLeft.name}
                  </h3>

                  <p className="text-xs text-[#5E7594] line-clamp-2 m-0 leading-relaxed">
                    {flagshipLeft.description || "In this course, you will learn web front-end development through the development of applications that run on a single browser."}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Row: 3 Columns (Class Progress / Trainees / Instructor) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3.5 border-t border-[#D4E1F1] text-xs">
              <div>
                <span className="text-[11px] font-bold text-[#5E7594] block mb-1">Class Progress</span>
                <div className="flex items-center gap-1">
                  <span className="count-pill count-pill-green">12</span>
                  <span className="count-pill count-pill-amber">2</span>
                  <span className="count-pill count-pill-grey">8</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#5E7594] block mb-1">Trainees</span>
                <div className="avatar-stack-wrap">
                  <span className="avatar-circle">J</span>
                  <span className="avatar-circle" style={{ background: '#1D4ED8' }}>G</span>
                  <span className="avatar-circle" style={{ background: '#3B82F6' }}>T</span>
                  <span className="avatar-circle avatar-more">+115</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#5E7594] block mb-1">Instructor</span>
                <div className="flex items-center gap-1.5 font-bold text-[#0E2342] truncate">
                  <span className="w-5 h-5 rounded-full bg-[#E0EEFF] text-[#1D4ED8] text-[10px] flex items-center justify-center font-bold">D</span>
                  <span className="truncate">{flagshipLeft.instructor || "David Wallace"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Right Highlight Card — 2nd Flagship Hackathon */}
        {flagshipRight && (
          <div className="circle-card p-5 lg:p-6 flex flex-col justify-between cursor-pointer" onClick={() => navigate(`/admin/hackathons/${flagshipRight._id}`)}>
            <div>
              <div className="flex items-start gap-4 mb-4">
                {/* Vibrant Gradient Thumbnail */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl card-thumb-emerald flex-shrink-0 shadow-md flex items-center justify-center text-white">
                  <Zap size={32} />
                </div>

                {/* Content Header & Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#5E7594]">
                      <span>{flagshipRight.participantsCount || 48} Trainees</span>
                      <span>•</span>
                      <span>{flagshipRight.materialsCount || 10} Materials</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                      <MoreVertical size={14} className="text-[#5E7594]" />
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0E2342] leading-snug mb-1 truncate">
                    {flagshipRight.name}
                  </h3>

                  <p className="text-xs text-[#5E7594] line-clamp-2 m-0 leading-relaxed">
                    {flagshipRight.description || "Deploy cloud infrastructure, configure distributed microservices, and deploy resilient CI/CD pipelines."}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Row: 3 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3.5 border-t border-[#D4E1F1] text-xs">
              <div>
                <span className="text-[11px] font-bold text-[#5E7594] block mb-1">Class Progress</span>
                <div className="flex items-center gap-1">
                  <span className="count-pill count-pill-green">12</span>
                  <span className="count-pill count-pill-amber">2</span>
                  <span className="count-pill count-pill-grey">8</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#5E7594] block mb-1">Trainees</span>
                <div className="avatar-stack-wrap">
                  <span className="avatar-circle">J</span>
                  <span className="avatar-circle" style={{ background: '#1D4ED8' }}>G</span>
                  <span className="avatar-circle" style={{ background: '#3B82F6' }}>M</span>
                  <span className="avatar-circle avatar-more">+43</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#5E7594] block mb-1">Instructor</span>
                <div className="flex items-center gap-1.5 font-bold text-[#0E2342] truncate">
                  <span className="w-5 h-5 rounded-full bg-[#E6F0FD] text-[#0E2342] text-[10px] flex items-center justify-center font-bold">J</span>
                  <span className="truncate">{flagshipRight.instructor || "John Doe"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ================= ROW 2: "ALL CLASSES / ALL HACKATHONS" GRID ================= */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-[#0E2342] tracking-tight m-0">All Classes &amp; Sprints</h2>
          <span 
            className="text-xs font-bold text-[#2F6FED] hover:underline cursor-pointer flex items-center gap-1"
            onClick={() => navigate('/admin/hackathons')}
          >
            View Full Registry <ArrowRight size={13} />
          </span>
        </div>

        {/* Responsive Grid matching the reference 4-column layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {gridHackathons.map((hack, idx) => {
            const hasPeachOutline = hack.outline === 'peach' || idx === 1 || idx === 5;
            const thumbGradient = getThumbGradient(idx);

            return (
              <div 
                key={hack._id || idx}
                onClick={() => navigate(`/admin/hackathons/${hack._id}`)}
                className={`circle-card p-4 flex flex-col justify-between cursor-pointer ${hasPeachOutline ? 'card-outline-peach' : ''}`}
                style={{ minHeight: '175px' }}
              >
                <div>
                  {/* Top Header: Mini Gradient Badge + Meta + Status + Dot Menu */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl ${thumbGradient} flex-shrink-0 shadow-sm flex items-center justify-center text-white font-bold text-xs`}>
                        {hack.name.charAt(0)}
                      </div>
                      <div className="text-[10.5px] font-bold text-[#5E7594] leading-tight truncate">
                        <span>{hack.participantsCount || 120} Trainees</span>
                        <br />
                        <span>{hack.materialsCount || 15} Materials</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className={`w-2 h-2 rounded-full ${hasPeachOutline ? 'bg-[#2F6FED]' : 'bg-[#10B981]'}`}></span>
                      <MoreVertical size={13} className="text-[#5E7594]" />
                    </div>
                  </div>

                  {/* Hackathon Title */}
                  <h4 className="text-sm font-extrabold text-[#0E2342] leading-snug mb-3 line-clamp-1">
                    {hack.name}
                  </h4>
                </div>

                {/* Progress & Trainees Row */}
                <div className="pt-2 border-t border-[#D4E1F1] flex flex-col gap-2">
                  {/* Class Progress with Segmented Bar */}
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-bold text-[#5E7594] mb-1">
                      <span>Class Progress</span>
                    </div>
                    <div className="seg-progress-bar">
                      <div className="segment seg-green" style={{ width: '65%' }}></div>
                      <div className="segment seg-amber" style={{ width: '20%' }}></div>
                      <div className="segment seg-grey" style={{ width: '15%' }}></div>
                    </div>
                  </div>

                  {/* Trainees Avatar Stack */}
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[10px] font-bold text-[#5E7594]">Trainees</span>
                    <div className="avatar-stack-wrap">
                      <span className="avatar-circle" style={{ width: '20px', height: '20px', fontSize: '9px' }}>J</span>
                      <span className="avatar-circle" style={{ width: '20px', height: '20px', fontSize: '9px', background: '#1D4ED8' }}>G</span>
                      <span className="avatar-circle avatar-more" style={{ width: '20px', height: '20px', fontSize: '8px' }}>+119</span>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
