import { useState, useEffect } from 'react';
import { 
  Users, Loader2, ArrowRight, 
  Plus, Copy, Check, Hash, Compass, 
  X 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../../services/api';
import { toast } from 'react-toastify';

const MyTeams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [joinCode, setJoinCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);

  // Create Team Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [hackathonName, setHackathonName] = useState('');
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const authUser = useSelector((state) => state.auth?.user);
  const authLoading = useSelector((state) => state.auth?.loading);

  const getResolvedUserId = () => {
    if (authUser?._id) return authUser._id;
    if (authUser?.id) return authUser.id;
    try {
      const stored = JSON.parse(localStorage.getItem('user'));
      if (stored?._id) return stored._id;
      if (stored?.id) return stored.id;
    } catch {
      /* ignore */
    }
    return localStorage.getItem('userId');
  };

  const userId = getResolvedUserId();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (userId) {
        try {
          const response = await api.get(`/team/user/${userId}`);
          if (mounted) {
            setTeams(response.data?.hasTeams ? (response.data.teams || []) : []);
          }
        } catch (error) {
          console.error("Error fetching user teams:", error);
          if (mounted) setTeams([]);
        } finally {
          if (mounted) setIsLoading(false);
        }
      } else if (!authLoading) {
        if (mounted) {
          setTeams([]);
          setIsLoading(false);
        }
      }
    };
    load();
    return () => { mounted = false; };
  }, [userId, authLoading]);

  const fetchAllTeams = async () => {
    try {
      const currentId = getResolvedUserId();
      if (currentId) {
        const response = await api.get(`/team/user/${currentId}`);
        if (response.data && response.data.hasTeams) {
          setTeams(response.data.teams || []);
        } else {
          setTeams([]);
        }
      } else {
        setTeams([]);
      }
    } catch (error) {
      console.error("Error fetching user teams:", error);
      setTeams([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Invite code ${code} copied!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) {
      toast.error('Please enter a team invite code.');
      return;
    }
    try {
      setIsJoining(true);
      const currentId = getResolvedUserId();
      const res = await api.post('/team/join', {
        inviteCode: joinCode.trim().toUpperCase(),
        userId: currentId
      });
      toast.success(res.data?.message || 'Joined squad successfully!');
      setJoinCode('');
      await fetchAllTeams();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid or expired invite code.');
    } finally {
      setIsJoining(false);
    }
  };

  const handleCreateSquad = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (!teamName.trim()) {
      setCreateError('Please provide a squad name.');
      toast.error('Please provide a squad name.');
      return;
    }
    if (!hackathonName.trim()) {
      setCreateError('No hackathon found. Please enter an ongoing or upcoming hackathon name.');
      toast.error('No hackathon found');
      return;
    }
    const currentId = getResolvedUserId();
    if (!currentId) {
      toast.error('User identity not loaded. Please log in again.');
      return;
    }

    try {
      setIsCreating(true);
      const res = await api.post('/team/create', {
        name: teamName.trim(),
        hackathonName: hackathonName.trim(),
        leaderId: currentId,
        maxSize: 4
      });
      toast.success(res.data?.message || 'Squad assembled successfully!');
      setIsCreateOpen(false);
      setTeamName('');
      setHackathonName('');
      setCreateError('');
      await fetchAllTeams();
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to create squad.';
      setCreateError(msg);
      toast.error(msg);
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading && authLoading) {
    return (
      <div className="py-24 flex flex-col justify-center items-center gap-3">
        <Loader2 className="animate-spin text-[#2F6FED]" size={38} />
        <p className="text-xs font-semibold text-[#5E7594]">Loading your squad workspaces...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto">

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#D4E1F1]">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0E2342] tracking-tight m-0">My Hackathon Squads</h1>
          <p className="text-xs text-[#5E7594] mt-1 mb-0">Manage assembled teams, member rosters, and project repositories.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="circle-btn-primary text-xs py-2.5 px-4 shadow-sm"
          >
            <Plus size={16} /> Assemble New Squad
          </button>
        </div>
      </div>

      {/* Quick Join Squad by Code Bar */}
      <div className="circle-card p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#0E2342] flex items-center gap-2 mb-1">
              <Hash size={16} className="text-[#2F6FED]" /> Have a Team Invite Code?
            </h3>
            <p className="text-xs text-[#5E7594] m-0">Enter the 6-character code shared by your squad leader to instantly join their roster.</p>
          </div>

          <form onSubmit={handleJoinByCode} className="flex items-center gap-2 w-full md:w-auto">
            <input 
              type="text" 
              placeholder="e.g. CW8821" 
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="circle-input font-mono font-bold uppercase tracking-wider text-center py-2 px-3 text-xs w-full md:w-44"
              maxLength={8}
            />
            <button 
              type="submit" 
              disabled={isJoining}
              className="circle-btn-primary text-xs py-2 px-4 shrink-0"
            >
              {isJoining ? <Loader2 size={14} className="animate-spin" /> : 'Join Squad'}
            </button>
          </form>
        </div>
      </div>

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div className="circle-card text-center py-16 px-6 max-w-xl mx-auto my-6">
          <div className="w-16 h-16 rounded-3xl bg-[#E6F0FD] text-[#0E2342] flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Users size={32} />
          </div>
          <h3 className="text-lg font-extrabold text-[#0E2342] mb-2">No Active Squads Yet</h3>
          <p className="text-xs text-[#5E7594] mb-6 max-w-sm mx-auto leading-relaxed">
            You are not currently enrolled in any hackathon teams. Assemble a new squad or enter an invite code above to get started!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button 
              onClick={() => setIsCreateOpen(true)}
              className="circle-btn-primary text-xs py-2.5 px-4"
            >
              <Plus size={16} /> Assemble New Squad
            </button>
            <button 
              onClick={() => navigate('/participant/explorer')} 
              className="circle-btn-secondary text-xs py-2.5 px-4"
            >
              <Compass size={16} /> Explore Hackathons
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => {
            const isLeader = team.leader === userId || team.leader?._id === userId;
            const validation = team.validation || {};
            const isValidTeam = Boolean(validation.isValid);
            const memberCount = team.members?.length || 0;
            const minSize = validation.minSize || team.minSize || 2;
            const maxSize = validation.maxSize || team.maxSize || 4;
            const unverifiedCount = validation.unverifiedCount ?? (team.members || []).filter((m) => !m?.isVerified).length;

            return (
              <div 
                key={team._id || team.id} 
                className="circle-card flex flex-col justify-between cursor-pointer group p-6"
                onClick={() => navigate(`/participant/team/${team._id || team.id}`)}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`circle-chip ${isValidTeam ? 'circle-chip-mint' : 'circle-chip-peach'}`}>
                      {isValidTeam ? 'Valid Team' : 'Incomplete / Invalid'}
                    </span>
                    {isLeader && (
                      <span className="circle-chip circle-chip-sky">
                        Team Lead
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-bold text-[#5E7594] uppercase tracking-wider block mb-1">
                    {team.hackathonName || "Hackathon Challenge"}
                  </span>
                  <h4 className="text-lg font-extrabold text-[#0E2342] mb-3 group-hover:text-[#2F6FED] transition-colors">{team.name}</h4>

                  <div className="flex flex-col gap-2.5 text-xs text-[#5E7594] pt-3 border-t border-[#D4E1F1]">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#5E7594]">Squad Members:</span>
                      <span className="font-bold text-[#0E2342]">{memberCount} / {minSize}–{maxSize} Members</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#5E7594]">Verification:</span>
                      <span className={`font-bold ${unverifiedCount === 0 && memberCount > 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {unverifiedCount === 0 && memberCount > 0 ? 'All Verified' : `${unverifiedCount} Unverified`}
                      </span>
                    </div>

                    {!isValidTeam && Array.isArray(validation.reasons) && validation.reasons.length > 0 && (
                      <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                        {validation.reasons[0]}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#5E7594]">Invite Code:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-extrabold text-[#1D4ED8] bg-[#E6F0FD] px-2.5 py-0.5 rounded-full text-xs border border-[#C4D9F2]">
                          {team.inviteCode}
                        </span>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyCode(team.inviteCode);
                          }}
                          className="p-1 rounded hover:bg-[#E6F0FD] text-[#5E7594] hover:text-[#0E2342] transition border-none bg-transparent cursor-pointer"
                          title="Copy Code"
                        >
                          {copiedCode === team.inviteCode ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  className="circle-btn-primary mt-6 w-full py-2.5 text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/participant/team/${team._id || team.id}`);
                  }}
                >
                  Open Team Workspace <ArrowRight size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Assemble Squad Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2342]/55 backdrop-blur-sm p-4">
          <div className="circle-card max-w-md w-full p-6 shadow-2xl relative bg-white">
            <button 
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-4 right-4 text-[#5E7594] hover:text-[#0E2342] bg-transparent border-none cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-[#E6F0FD] text-[#0E2342] flex items-center justify-center font-bold">
                <Users size={20} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#0E2342] m-0">Assemble New Squad</h3>
                <p className="text-xs text-[#5E7594] m-0">Set up your roster and get a unique invite code for teammates.</p>
              </div>
            </div>

            <form onSubmit={handleCreateSquad} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-[#0E2342] block mb-1">Squad / Team Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. CodeForge Syndicate" 
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="circle-input w-full text-xs py-2 px-3"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0E2342] block mb-1">Target Hackathon / Project</label>
                <input 
                  type="text" 
                  placeholder="Enter ongoing or upcoming hackathon name" 
                  value={hackathonName}
                  onChange={(e) => { setHackathonName(e.target.value); if (createError) setCreateError(''); }}
                  className="circle-input w-full text-xs py-2 px-3"
                  required
                />
              </div>

              {createError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {createError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsCreateOpen(false)}
                  className="circle-btn-secondary text-xs py-2 px-4"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isCreating}
                  className="circle-btn-primary text-xs py-2 px-4"
                >
                  {isCreating ? <Loader2 size={14} className="animate-spin" /> : 'Create Squad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MyTeams;
