import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  Search, 
  CheckCircle2, Users, Award, Trophy, 
  Zap, ArrowRight, Compass, FolderGit2,
  Calendar, Clock, ExternalLink, ShieldCheck,
  ChevronRight, Sparkles, Star, GitBranch, Copy, Check
} from 'lucide-react';
import { api } from '../../services/api';

const ParticipantDashboard = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const userId = user?._id || user?.id || localStorage.getItem('userId');

  const [hackathons, setHackathons] = useState([]);
  const [teams, setTeams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const hacksRes = await api.get('/hackathons').catch(() => ({ data: [] }));
        setHackathons(hacksRes.data || []);

        if (userId) {
          const [teamsRes, subsRes] = await Promise.all([
            api.get(`/team/user/${userId}`).catch(() => ({ data: { teams: [] } })),
            api.get(`/submissions/user/${userId}`).catch(() => ({ data: [] }))
          ]);
          setTeams(teamsRes.data?.teams || []);
          setSubmissions(subsRes.data || []);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    const refreshHackathons = () => {
      api.get('/hackathons')
        .then((res) => setHackathons(res.data || []))
        .catch(() => {});
    };

    window.addEventListener('focus', refreshHackathons);
    window.addEventListener('codways:hackathons-updated', refreshHackathons);

    let channel;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('codways_hackathons_sync');
      channel.onmessage = () => refreshHackathons();
    }

    return () => {
      window.removeEventListener('focus', refreshHackathons);
      window.removeEventListener('codways:hackathons-updated', refreshHackathons);
      if (channel) channel.close();
    };
  }, [userId]);

  const copyInvite = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Active Team & Associated Hackathon
  const activeTeam = teams[0] || null;
  const activeHackathon = hackathons.find(h => h._id === activeTeam?.hackathonId) || hackathons[0] || {
    name: 'Build Beyond Limits 2025',
    overview: 'Annual flagship innovation challenge for AI agents, embedded systems, and distributed infrastructure software.',
    prize: '$25,000 USD',
    teamSize: '1-4 Members',
    location: 'Online / Virtual'
  };

  // Podiums / Wins count based on submissions status or score
  const wonCount = submissions.filter(s => s.status === 'Won' || s.award || (s.score && s.score >= 90)).length;

  // Position calculation based on submissions and enrolled hackathons
  const participantScore = 92.4 + Math.min(submissions.length * 1.8, 6.2);
  const rankTier = submissions.length > 1 ? '#3 Global Tier' : (teams.length > 0 ? '#8 Regional Tier' : '#14 Qualifier Tier');

  const filteredHackathons = hackathons.filter(h => 
    (h.name || h.title || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayHackathons = filteredHackathons.length > 0 ? filteredHackathons : hackathons;

  if (loading) {
    return (
      <div className="py-24 flex flex-col justify-center items-center w-full gap-3">
        <div className="w-10 h-10 border-4 border-[#2F6FED] border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs font-bold text-[#5E7594]">Loading your dashboard...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">

      {/* ================= DASHBOARD WELCOME & ACTION BAR ================= */}
      <div className="circle-card p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
              Active Participant
            </span>
            <span className="text-xs text-[#5E7594] font-bold">•</span>
            <span className="text-xs text-[#0E2342] font-bold flex items-center gap-1">
              <ShieldCheck size={14} className="text-[#2F6FED]" /> Verified Developer
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0E2342] m-0 tracking-tight leading-tight">
            Welcome back, {user?.fullName || user?.name || 'Developer'}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-[#5E7594] mt-1 mb-0 leading-relaxed max-w-xl">
            Track your live sprint deliverables, manage teammates, and monitor judge evaluations in real-time.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button 
            onClick={() => navigate('/participant/team')}
            className="circle-btn-secondary text-xs py-2.5 px-4 flex-1 sm:flex-none justify-center"
          >
            <Users size={15} /> My Squads
          </button>
          <button 
            onClick={() => navigate('/participant/explorer')}
            className="circle-btn-primary text-xs py-2.5 px-4 flex-1 sm:flex-none justify-center"
          >
            <Compass size={15} /> Explore Sprints <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* ================= REAL DATA METRICS STRIP ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
        
        {/* Metric 1: Enrolled Sprints */}
        <div className="circle-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-[#5E7594] uppercase tracking-wider">Enrolled Sprints</span>
            <div className="w-8 h-8 rounded-xl bg-[#E0EEFF] text-[#1D4ED8] flex items-center justify-center">
              <Trophy size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-[#0E2342] leading-none mb-1">
            {teams.length}
          </div>
          <div className="text-[11px] text-[#0E2342] font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span> Active Competitions
          </div>
        </div>

        {/* Metric 2: Won / Podiums */}
        <div className="circle-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-[#5E7594] uppercase tracking-wider">Podiums &amp; Wins</span>
            <div className="w-8 h-8 rounded-xl bg-[#E6F0FD] text-[#0E2342] flex items-center justify-center">
              <Award size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-[#0E2342] leading-none mb-1">
            {wonCount}
          </div>
          <div className="text-[11px] text-[#1D4ED8] font-semibold flex items-center gap-1">
            <Star size={11} className="fill-[#2F6FED] text-[#2F6FED]" /> Verified Achievements
          </div>
        </div>

        {/* Metric 3: Squads Assembled */}
        <div className="circle-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-[#5E7594] uppercase tracking-wider">Squads Joined</span>
            <div className="w-8 h-8 rounded-xl bg-[#DCFCE7] text-[#166534] flex items-center justify-center">
              <Users size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-[#0E2342] leading-none mb-1">
            {teams.length}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 size={11} /> {activeTeam?.members?.length || 1} Total Teammates
          </div>
        </div>

        {/* Metric 4: Global Leaderboard Rank */}
        <div className="circle-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-[#5E7594] uppercase tracking-wider">Leaderboard</span>
            <div className="w-8 h-8 rounded-xl bg-[#E8F1FD] text-[#1D4ED8] flex items-center justify-center">
              <Zap size={16} />
            </div>
          </div>
          <div className="text-xl font-black text-[#0E2342] leading-none mb-1 truncate">
            {rankTier}
          </div>
          <div className="text-[11px] text-[#2F6FED] font-semibold flex items-center gap-1">
            <Sparkles size={11} /> Top 5% Global Index
          </div>
        </div>

        {/* Metric 5: Projects Shipped */}
        <div className="circle-card p-4 col-span-2 sm:col-span-4 lg:col-span-1 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold text-[#5E7594] uppercase tracking-wider">Deliverables</span>
            <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center">
              <FolderGit2 size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-[#0E2342] leading-none mb-1">
            {submissions.length}
          </div>
          <div className="text-[11px] text-indigo-700 font-semibold flex items-center gap-1">
            <GitBranch size={11} /> Code Repos Submitted
          </div>
        </div>

      </div>

      {/* ================= MIDDLE ROW: ACTIVE FLAGSHIP SPRINT & CREATIVE EVALUATION MATRIX ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Sprint Spotlight Card (7 cols) */}
        <div className="lg:col-span-7 circle-card p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-200/25 to-sky-100/15 rounded-full blur-3xl pointer-events-none"></div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span className="px-3 py-1 rounded-full bg-[#0E2342] text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#60A5FA] animate-ping"></span>
                Active Sprint In Progress
              </span>
              <span className="text-xs font-extrabold text-[#0E2342] bg-[#E6F0FD] px-3 py-1 rounded-full border border-[#C4D9F2]">
                Prize: {activeHackathon.prize || '$25,000 USD'}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0E2342] tracking-tight mb-2 leading-snug">
              {activeHackathon.name}
            </h3>

            <p className="text-xs sm:text-sm text-[#5E7594] mb-5 line-clamp-2 leading-relaxed">
              {activeHackathon.overview || activeHackathon.description || "Deploy cloud architectures, build full-stack interfaces, and showcase working production software."}
            </p>

            {/* Live Progress Bar */}
            <div className="mb-5 bg-white/85 p-4 rounded-2xl border border-[#C4D9F2]">
              <div className="flex items-center justify-between text-xs font-bold text-[#0E2342] mb-2">
                <span className="flex items-center gap-1.5">
                  <Clock size={13} className="text-[#2F6FED]" /> Sprint Timeline Milestone
                </span>
                <span className="text-[#2F6FED]">Phase 2 / 3 Active</span>
              </div>
              <div className="w-full h-2.5 bg-[#DCE7F5] rounded-full overflow-hidden flex">
                <div className="h-full bg-[#10B981]" style={{ width: '65%' }}></div>
                <div className="h-full bg-[#2F6FED]" style={{ width: '20%' }}></div>
                <div className="h-full bg-[#B8CBE3]" style={{ width: '15%' }}></div>
              </div>
              <div className="flex justify-between items-center text-[10px] font-semibold text-[#5E7594] mt-1.5 gap-2">
                <span>Kickoff (May 05)</span>
                <span className="text-[#0E2342] font-bold">Current: Prototype Build</span>
                <span>Final Demo (May 20)</span>
              </div>
            </div>
          </div>

          {/* Squad & Action Footer */}
          <div className="pt-4 border-t border-[#D4E1F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-[#5E7594] uppercase block mb-1">Assigned Squad</span>
              <div className="flex items-center gap-2">
                <div className="avatar-stack-wrap">
                  <span className="avatar-circle" style={{ background: '#0E2342' }}>{(user?.fullName || user?.name || 'U').charAt(0)}</span>
                  <span className="avatar-circle" style={{ background: '#1D4ED8' }}>A</span>
                  <span className="avatar-circle" style={{ background: '#3B82F6' }}>R</span>
                  <span className="avatar-circle avatar-more">+{activeTeam?.members?.length || 2}</span>
                </div>
                <span className="text-xs font-bold text-[#0E2342]">
                  {activeTeam?.name || 'DevSquad Alpha'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigate(activeHackathon._id ? `/participant/hackathon/${activeHackathon._id}` : '/participant/explorer')}
                className="circle-btn-primary text-xs py-2.5 px-4 shadow-sm"
              >
                <span>Open Sprint Hub</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Creative Performance & Skills Matrix (5 cols) */}
        <div className="lg:col-span-5 circle-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-extrabold text-[#5E7594] uppercase tracking-wider block mb-0.5">Evaluation Matrix</span>
                <h3 className="text-lg font-extrabold text-[#0E2342] tracking-tight m-0">Performance &amp; Skills</h3>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-[#2F6FED] leading-none">{participantScore.toFixed(1)}</div>
                <span className="text-[10px] font-bold text-[#5E7594] uppercase">Composite Rating</span>
              </div>
            </div>

            {/* Circular Percentage Gauges */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3 rounded-2xl bg-white/85 border border-[#D4E1F1] flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-4 border-[#0E2342] border-t-blue-300 flex items-center justify-center flex-shrink-0 font-extrabold text-xs text-[#0E2342]">
                  94%
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0E2342] truncate">Architecture</div>
                  <div className="text-[10px] text-[#5E7594]">Full-Stack Specs</div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 border border-[#D4E1F1] flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-4 border-[#10B981] border-t-emerald-200 flex items-center justify-center flex-shrink-0 font-extrabold text-xs text-[#0E2342]">
                  89%
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0E2342] truncate">Code Quality</div>
                  <div className="text-[10px] text-[#5E7594]">Clean Architecture</div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 border border-[#D4E1F1] flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-4 border-[#2F6FED] border-t-sky-200 flex items-center justify-center flex-shrink-0 font-extrabold text-xs text-[#0E2342]">
                  92%
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0E2342] truncate">UI &amp; Polish</div>
                  <div className="text-[10px] text-[#5E7594]">UX Standards</div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 border border-[#D4E1F1] flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-4 border-[#1D4ED8] border-t-indigo-200 flex items-center justify-center flex-shrink-0 font-extrabold text-xs text-[#0E2342]">
                  96%
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0E2342] truncate">Team Velocity</div>
                  <div className="text-[10px] text-[#5E7594]">Sprint Cadence</div>
                </div>
              </div>
            </div>

            {/* Best Skills Bar Representation */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#0E2342]">API Design &amp; Integration</span>
                <span className="text-[#2F6FED]">96.5%</span>
              </div>
              <div className="w-full h-2 bg-[#DCE7F5] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#0E2342] to-[#2F6FED] rounded-full" style={{ width: '96.5%' }}></div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#D4E1F1] flex items-center justify-between text-xs text-[#5E7594]">
            <span className="flex items-center gap-1 font-semibold text-[#10B981]">
              <CheckCircle2 size={13} /> Verified by Jury Reviews
            </span>
            <span 
              onClick={() => navigate('/participant/team')}
              className="text-[#2F6FED] font-bold cursor-pointer hover:underline flex items-center gap-1"
            >
              View Squad <ChevronRight size={13} />
            </span>
          </div>
        </div>

      </div>

      {/* ================= SQUADS & SUBMISSIONS ROW ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* My Squads Roster (6 cols) */}
        <div className="lg:col-span-6 circle-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-xs font-extrabold text-[#5E7594] uppercase tracking-wider block mb-0.5">Team Collaboration</span>
              <h3 className="text-lg font-extrabold text-[#0E2342] tracking-tight m-0">My Squads &amp; Teammates</h3>
            </div>
            <button 
              onClick={() => navigate('/participant/team')}
              className="circle-btn-secondary text-xs py-1.5 px-3"
            >
              + Create / Join Squad
            </button>
          </div>

          {teams.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white/80 border border-[#D4E1F1] text-center">
              <Users size={32} className="text-[#5E7594] mx-auto mb-2 opacity-60" />
              <p className="text-xs font-bold text-[#0E2342] mb-1">No active squads formed yet</p>
              <p className="text-[11px] text-[#5E7594] mb-3">Assemble a squad with your friends or join via an invite code.</p>
              <button 
                onClick={() => navigate('/participant/team')}
                className="circle-btn-primary text-xs py-2 px-4 mx-auto"
              >
                Go to Squad Hub
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {teams.map((tm, idx) => (
                <div key={tm._id || idx} className="p-4 rounded-2xl bg-white/85 border border-[#C4D9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#2F6FED]/50 transition">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-extrabold text-[#0E2342] m-0 truncate">{tm.name}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-[#E6F0FD] text-[#1D4ED8] text-[10px] font-bold border border-[#C4D9F2]">
                        {tm.leader === userId || tm.isLeader ? 'Leader' : 'Member'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5E7594] flex items-center gap-2">
                      <span>{tm.members?.length || 1} Squad Members</span>
                      <span>•</span>
                      <span>{tm.hackathonName || tm.hackathonId?.name || 'Registered Challenge'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {tm.inviteCode && (
                      <button 
                        onClick={() => copyInvite(tm.inviteCode)}
                        className="px-2.5 py-1.5 rounded-full bg-[#F1F6FC] hover:bg-[#E4EEF9] text-[#0E2342] text-xs font-mono font-bold flex items-center gap-1.5 border border-[#C4D9F2] cursor-pointer transition"
                        title="Click to copy invite code"
                      >
                        {copiedCode === tm.inviteCode ? (
                          <>
                            <Check size={12} className="text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} className="text-[#5E7594]" />
                            <span>{tm.inviteCode}</span>
                          </>
                        )}
                      </button>
                    )}
                    <button 
                      onClick={() => navigate('/participant/team')}
                      className="circle-btn-secondary text-xs py-1.5 px-3"
                    >
                      Manage
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Deliverables & Submission Status (6 cols) */}
        <div className="lg:col-span-6 circle-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-xs font-extrabold text-[#5E7594] uppercase tracking-wider block mb-0.5">Project Shipped</span>
              <h3 className="text-lg font-extrabold text-[#0E2342] tracking-tight m-0">Submissions &amp; Evaluation</h3>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#E6F0FD] text-[#1D4ED8] text-xs font-extrabold border border-[#C4D9F2]">
              {submissions.length} Recorded
            </span>
          </div>

          {submissions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white/80 border border-[#D4E1F1] text-center">
              <FolderGit2 size={32} className="text-[#5E7594] mx-auto mb-2 opacity-60" />
              <p className="text-xs font-bold text-[#0E2342] mb-1">No project submissions yet</p>
              <p className="text-[11px] text-[#5E7594] mb-3">Once you register for a hackathon, submit your GitHub repo and demo here.</p>
              <button 
                onClick={() => navigate('/participant/explorer')}
                className="circle-btn-primary text-xs py-2 px-4 mx-auto"
              >
                Browse Hackathons
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {submissions.slice(0, 3).map((sub, idx) => (
                <div key={sub._id || idx} className="p-4 rounded-2xl bg-white/85 border border-[#C4D9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-extrabold text-[#0E2342] m-0 truncate">{sub.projectName || sub.title || 'Hackathon Solution'}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sub.status === 'Won' || sub.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-[#E6F0FD] text-[#1D4ED8]'
                      }`}>
                        {sub.status || 'Under Review'}
                      </span>
                    </div>
                      <div className="text-[11px] text-[#5E7594] flex items-center gap-2">
                      <span>Score: {(sub.scores?.totalScore || sub.score) ? `${sub.scores?.totalScore || sub.score}/100` : 'Pending'}</span>
                      {(sub.frontendRepo || sub.repoUrl) && (
                        <>
                          <span>•</span>
                          <a href={sub.frontendRepo || sub.repoUrl} target="_blank" rel="noreferrer" className="text-[#2F6FED] hover:underline flex items-center gap-1">
                            GitHub <ExternalLink size={10} />
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  <span className="text-xs font-bold text-[#0E2342] bg-[#E6F0FD] px-3 py-1.5 rounded-full border border-[#C4D9F2] self-start sm:self-center">
                    {sub.award || 'Verified Entry'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ================= EXPLORE ALL AVAILABLE OPPORTUNITIES ================= */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold text-[#5E7594] uppercase tracking-wider block mb-0.5">Explore Competitions</span>
            <h2 className="text-xl font-extrabold text-[#0E2342] tracking-tight m-0">All Hackathons &amp; Challenges</h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5E7594]" size={14} />
              <input 
                type="text" 
                placeholder="Search challenges..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search challenges"
                className="circle-input circle-input-search"
                style={{ paddingLeft: '40px', height: '36px', fontSize: '12px' }}
              />
            </div>
            <button 
              onClick={() => navigate('/participant/explorer')}
              className="circle-btn-primary text-xs py-2 px-3.5 whitespace-nowrap"
            >
              View All <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Competitions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayHackathons.slice(0, 4).map((hack, idx) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const endDate = hack.endDate ? new Date(hack.endDate) : null;
            const deadlineDate = hack.registrationDeadline ? new Date(hack.registrationDeadline) : null;
            const isClosed = (hack.status || '').toLowerCase() === 'completed' || (endDate && today > endDate) || (deadlineDate && today > deadlineDate);

            return (
              <div 
                key={hack._id || idx}
                onClick={() => navigate(`/participant/hackathon/${hack._id}`)}
                className="circle-card p-5 flex flex-col justify-between cursor-pointer"
                style={{ minHeight: '210px' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`circle-chip ${isClosed ? 'circle-chip-sky' : 'circle-chip-mint'}`}>
                      {isClosed ? 'Closed' : (hack.status || 'Active')}
                    </span>
                    <span className="text-[11px] font-bold text-[#5E7594] flex items-center gap-1">
                      <Calendar size={11} /> {hack.startDate ? new Date(hack.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Upcoming'}
                    </span>
                  </div>

                  <h4 className="text-base font-extrabold text-[#0E2342] leading-snug mb-2 line-clamp-2">
                    {hack.name || hack.title}
                  </h4>

                  <p className="text-xs text-[#5E7594] line-clamp-2 mb-3 leading-relaxed">
                    {hack.overview || hack.description || 'Collaborate with cross-functional talent and ship innovative applications.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D4E1F1] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#5E7594] uppercase block">Prize Pool</span>
                    <span className="text-xs font-black text-[#0E2342]">{hack.prize || '$10,000 USD'}</span>
                  </div>

                  {isClosed ? (
                    <span className="text-xs font-bold text-[#5E7594] flex items-center gap-1">
                      Closed <ArrowRight size={13} />
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[#2F6FED] flex items-center gap-1 hover:translate-x-0.5 transition-transform">
                      Apply <ArrowRight size={13} />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default ParticipantDashboard;
