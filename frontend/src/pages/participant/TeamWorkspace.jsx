import { useState, useEffect } from 'react';
import { Link as LinkIcon, Copy, CheckCircle, Loader2, ArrowLeft, Mail, GraduationCap } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api';

const TeamWorkspace = () => {
  const navigate = useNavigate();
  const { teamId } = useParams(); 
  
  const [teamData, setTeamData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeamData = async () => {
      if (!teamId) {
        setIsLoading(false);
        return; 
      }

      try {
        const response = await api.get(`/team/${teamId}`);
        
        if (response.data.hasTeam) {
          setTeamData(response.data.team);
        } else {
          setError("Team not found.");
        }
      } catch (err) {
        console.error("Error fetching team:", err);
        setError("Could not load workspace.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeamData();
  }, [teamId]);

  const handleCopyLink = () => {
    if (teamData) {
      navigator.clipboard.writeText(`https://codeways.com/join/${teamData.inviteCode}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <Loader2 className="animate-spin text-[#2F6FED]" size={36} />
      </div>
    );
  }

  if (error || !teamData) {
    return (
      <div className="circle-card text-center py-12 max-w-md mx-auto">
        <h3 className="text-base font-extrabold text-red-600 mb-2">{error || "Team not found"}</h3>
        <button onClick={() => navigate(-1)} className="circle-btn-primary">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">

      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition bg-transparent border-none cursor-pointer self-start p-0"
      >
        <ArrowLeft size={16} /> Back to My Squads
      </button>

      {/*  */}
      <div className="circle-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center flex-wrap gap-2 mb-1">
            <h2 className="text-xl font-extrabold text-slate-900">{teamData.name}</h2>
            <span className={`circle-chip ${teamData.validation?.isValid ? 'circle-chip-mint' : 'circle-chip-peach'}`}>
              {teamData.validation?.isValid ? 'Valid Team' : 'Incomplete / Invalid'}
            </span>
          </div>
          <p className="text-xs font-bold text-[#2F6FED] uppercase tracking-wider">{teamData.hackathonName}</p>
          {!teamData.validation?.isValid && Array.isArray(teamData.validation?.reasons) && teamData.validation.reasons.length > 0 && (
            <p className="text-xs font-semibold text-amber-700 mt-1 mb-0">
              {teamData.validation.reasons.join(' ')}
            </p>
          )}
        </div>

        {/*  */}
        <div className="flex items-center gap-2 p-2 rounded-full bg-white/85 border border-[#C4D9F2] w-full md:w-auto">
          <LinkIcon size={16} className="text-[#2F6FED] ml-2 shrink-0" />
          <span className="font-mono text-xs font-bold text-[#0E2342] px-1 select-all truncate">
            codeways.com/join/{teamData.inviteCode}
          </span>
          <button 
            onClick={handleCopyLink}
            className="circle-btn-primary text-xs py-1.5 px-3.5 shrink-0"
          >
            {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/*  */}
      <div className="circle-card">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#D4E1F1]">
          <h3 className="text-sm font-extrabold text-[#0E2342] uppercase tracking-wider">
            Squad Roster ({teamData.members.length} / {teamData.validation?.minSize || teamData.minSize || 2}–{teamData.validation?.maxSize || teamData.maxSize || 4})
          </h3>
          <span className="circle-chip circle-chip-sky">
            {Math.max(0, (teamData.validation?.maxSize || teamData.maxSize || 4) - teamData.members.length)} Slots Available
          </span>
        </div>

        <div className="flex flex-col divide-y divide-[#E6EEF8]">
          {teamData.members.map((member) => (
            <div key={member._id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0E2342] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {member.fullName ? member.fullName.charAt(0).toUpperCase() : '?'}
                </div>
                <div>
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="text-sm font-bold text-[#0E2342]">{member.fullName || 'Teammate'}</span>
                    {teamData.leader === member._id && (
                      <span className="circle-chip circle-chip-sky text-[10px]">Leader</span>
                    )}
                    <span className={`circle-chip text-[10px] ${member.isVerified ? 'circle-chip-mint' : 'circle-chip-peach'}`}>
                      {member.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#5E7594] mt-0.5">
                    {member.email && <span className="flex items-center gap-1"><Mail size={12} /> {member.email}</span>}
                    {member.college && <span className="flex items-center gap-1"><GraduationCap size={12} /> {member.college}</span>}
                  </div>
                </div>
              </div>

              {member.skills && member.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 self-start sm:self-auto">
                  {member.skills.map((skill, sIdx) => (
                    <span key={sIdx} className="circle-chip circle-chip-sky text-[10px]">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Empty slot placeholder */}
          {teamData.members.length < (teamData.maxSize || 4) && (
            <div className="py-4 border-dashed border-2 border-[#C4D9F2] rounded-2xl flex items-center justify-center text-xs font-semibold text-[#5E7594] mt-3">
              + Share your invite code <strong className="text-[#0E2342] ml-1">{teamData.inviteCode}</strong> to fill remaining slots
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default TeamWorkspace;
