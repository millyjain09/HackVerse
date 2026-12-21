import { useState, useEffect } from 'react';
import { 
  CheckCircle, GitBranch, Link as LinkIcon, 
  AlertCircle, Send, History, Zap, Loader2
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { api } from '../../services/api';
import { createSubmission, getUserSubmissions } from '../../services/submissionAPI';

const Submissions = () => {
  const authUser = useSelector((state) => state.auth.user);
  const userId = authUser?._id || authUser?.id || localStorage.getItem('userId');

  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'history'

  const [userTeams, setUserTeams] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [submissionHistory, setSubmissionHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState({
    hackathonId: '',
    teamId: '',
    projectName: '', 
    tagline: '', 
    problem: '', 
    solution: '',
    techStack: '', 
    frontendRepo: '', 
    backendRepo: '', 
    liveUrl: '', 
    videoLink: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);

        const [hackathonsRes, subsRes] = await Promise.all([
          api.get('/hackathons'),
          userId ? getUserSubmissions(userId) : Promise.resolve([])
        ]);

        const allHacks = hackathonsRes.data || [];
        setHackathons(allHacks);
        setSubmissionHistory(subsRes || []);

        if (userId) {
          const teamsRes = await api.get(`/team/user/${userId}`).catch(() => ({ data: { teams: [] } }));
          const teams = teamsRes.data?.teams || [];
          setUserTeams(teams);

          const firstHack = teams.length > 0 
            ? allHacks.find(h => h._id?.toString() === teams[0].hackathonId || h.name === teams[0].hackathonName) || allHacks[0]
            : allHacks[0];

          setFormData(prev => ({
            ...prev,
            hackathonId: firstHack?._id || '',
            teamId: teams[0]?._id || ''
          }));
        }
      } catch (err) {
        console.error("Error loading submissions data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [userId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!formData.projectName || !formData.problem || !formData.solution) {
      setSubmitError('Project title, problem statement, and solution description are required.');
      return;
    }

    const selectedTeam = userTeams.find(t => t._id?.toString() === formData.teamId) || userTeams[0];
    if (!selectedTeam) {
      setSubmitError('You must belong to a valid team to submit a project. Individual submissions are disabled.');
      return;
    }
    if (selectedTeam.validation && !selectedTeam.validation.isValid) {
      setSubmitError(`Your team "${selectedTeam.name}" is not valid yet: ${selectedTeam.validation.reasons?.join(' ')}`);
      return;
    }

    try {
      setIsSubmitting(true);

      const targetHackathon = hackathons.find(h => h._id?.toString() === formData.hackathonId) || hackathons[0] || {};
      const targetTeam = selectedTeam;

      const payload = {
        projectName: formData.projectName,
        title: formData.projectName,
        tagline: formData.tagline,
        problem: formData.problem,
        solution: formData.solution,
        techStack: formData.techStack ? formData.techStack.split(',').map(s => s.trim()) : [],
        frontendRepo: formData.frontendRepo,
        backendRepo: formData.backendRepo,
        liveUrl: formData.liveUrl,
        videoLink: formData.videoLink,
        videoUrl: formData.videoLink,
        hackathonId: targetHackathon._id?.toString() || formData.hackathonId || 'general',
        hackathonName: targetHackathon.name || 'Hackathon Event',
        teamId: targetTeam._id?.toString() || null,
        teamName: targetTeam.name || targetTeam.teamName || 'Team Project',
        userId: userId,
        round: 'Round 1 - Vision Craft'
      };

      await createSubmission(payload);
      setShowSuccess(true);

      if (userId) {
        const updatedSubs = await getUserSubmissions(userId);
        setSubmissionHistory(updatedSubs || []);
      }

      setTimeout(() => {
        setShowSuccess(false);
        setActiveTab('history');
      }, 1500);

    } catch (err) {
      console.error("Submission failed:", err);
      setSubmitError(err.response?.data?.error || 'Failed to submit project. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/*  */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Project Deliverables</h2>
          <p className="text-xs text-slate-400">Ship code, present deliverables, and track jury evaluation scores.</p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-white/85 rounded-full border border-[#C4D9F2]">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border-none ${
              activeTab === 'active' ? 'bg-[#0E2342] text-white shadow-sm' : 'bg-transparent text-[#5E7594] hover:text-[#0E2342]'
            }`}
          >
            <Zap size={14} className="inline mr-1.5" /> Submit Project
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border-none ${
              activeTab === 'history' ? 'bg-[#0E2342] text-white shadow-sm' : 'bg-transparent text-[#5E7594] hover:text-[#0E2342]'
            }`}
          >
            <History size={14} className="inline mr-1.5" /> Portfolio ({submissionHistory.length})
          </button>
        </div>
      </div>

      {/*  */}
      {submitError && (
        <div className="p-3.5 rounded-2xl bg-red-50 text-red-700 text-xs font-bold border border-red-100 flex items-center gap-2">
          <AlertCircle size={16} /> {submitError}
        </div>
      )}
      {showSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-100 flex items-center gap-2">
          <CheckCircle size={16} /> Project submitted successfully! Redirecting to portfolio...
        </div>
      )}

      {isLoading ? (
        <div className="py-20 flex justify-center items-center">
          <Loader2 className="animate-spin text-[#2F6FED]" size={40} />
        </div>
      ) : (
        <>
          {activeTab === 'active' && (
        <div className="circle-card flex flex-col gap-5">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Project Submission Form</h3>
            <p className="text-xs text-slate-400">Ensure your demo and repository URLs are public and accessible to judges.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Target Hackathon</label>
                <select 
                  name="hackathonId" 
                  value={formData.hackathonId} 
                  onChange={handleChange}
                  className="circle-input cursor-pointer"
                >
                  {hackathons.map(h => (
                    <option key={h._id || h.id} value={h._id || h.id}>{h.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Submitting Squad</label>
                <select 
                  name="teamId" 
                  value={formData.teamId} 
                  onChange={handleChange}
                  className="circle-input cursor-pointer"
                >
                  {userTeams.length > 0 ? userTeams.map(t => (
                    <option key={t._id || t.id} value={t._id || t.id}>
                      {t.name || t.teamName} {t.validation?.isValid ? '(Valid)' : '(Incomplete / Invalid)'}
                    </option>
                  )) : (
                    <option value="">No team formed yet</option>
                  )}
                </select>
                {(() => {
                  const activeTeam = userTeams.find(t => t._id?.toString() === formData.teamId) || userTeams[0];
                  if (!activeTeam) {
                    return (
                      <p className="text-[11px] font-semibold text-red-600 mt-1 mb-0">
                        A valid team (all members verified and valid member count) is required to submit.
                      </p>
                    );
                  }
                  if (activeTeam.validation && !activeTeam.validation.isValid) {
                    return (
                      <p className="text-[11px] font-semibold text-amber-700 mt-1 mb-0">
                        {activeTeam.validation.reasons?.join(' ')}
                      </p>
                    );
                  }
                  return null;
                })()}
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">Project Name</label>
                <input 
                  type="text" 
                  name="projectName" 
                  value={formData.projectName} 
                  onChange={handleChange} 
                  placeholder="e.g. SmartGrid AI" 
                  className="circle-input" 
                  required 
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">One-Line Elevator Tagline</label>
                <input 
                  type="text" 
                  name="tagline" 
                  value={formData.tagline} 
                  onChange={handleChange} 
                  placeholder="e.g. Autonomous Carbon Footprint Tracking & Energy Optimization" 
                  className="circle-input" 
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">Problem Statement</label>
                <textarea 
                  name="problem" 
                  rows="3" 
                  value={formData.problem} 
                  onChange={handleChange} 
                  placeholder="What core challenge or inefficiency does your solution tackle?" 
                  className="circle-input" 
                  required 
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">Proposed Solution &amp; Architecture</label>
                <textarea 
                  name="solution" 
                  rows="3" 
                  value={formData.solution} 
                  onChange={handleChange} 
                  placeholder="Describe your technical implementation, workflow, and core impact." 
                  className="circle-input" 
                  required 
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">Tech Stack (comma separated)</label>
                <input 
                  type="text" 
                  name="techStack" 
                  value={formData.techStack} 
                  onChange={handleChange} 
                  placeholder="React, Node.js, Express, MongoDB, FastAPI" 
                  className="circle-input" 
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Frontend / Main Repo</label>
                <input 
                  type="url" 
                  name="frontendRepo" 
                  value={formData.frontendRepo} 
                  onChange={handleChange} 
                  placeholder="https://github.com/org/frontend" 
                  className="circle-input" 
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Backend / API Repo</label>
                <input 
                  type="url" 
                  name="backendRepo" 
                  value={formData.backendRepo} 
                  onChange={handleChange} 
                  placeholder="https://github.com/org/backend" 
                  className="circle-input" 
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Live Application URL</label>
                <input 
                  type="url" 
                  name="liveUrl" 
                  value={formData.liveUrl} 
                  onChange={handleChange} 
                  placeholder="https://my-app.vercel.app" 
                  className="circle-input" 
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Demo Video Link</label>
                <input 
                  type="url" 
                  name="videoLink" 
                  value={formData.videoLink} 
                  onChange={handleChange} 
                  placeholder="https://youtube.com/watch?v=demo" 
                  className="circle-input" 
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button 
                type="submit" 
                disabled={isSubmitting} 
                className="circle-btn-primary px-8"
              >
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Submit Project Deliverable
              </button>
            </div>
          </form>
        </div>
      )}

      {/*  */}
      {activeTab === 'history' && (
        <div className="flex flex-col gap-4">
          {submissionHistory.length === 0 ? (
            <div className="circle-card text-center py-12">
              <p className="text-xs text-slate-400 mb-3">No submitted projects in your portfolio yet.</p>
              <button onClick={() => setActiveTab('active')} className="circle-btn-primary">
                Submit Your First Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {submissionHistory.map((sub, idx) => (
                <div key={sub._id || sub.id || idx} className="circle-card flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="circle-chip circle-chip-mint">
                        {sub.status || 'Submitted'}
                      </span>
                      {sub.scores?.totalScore > 0 ? (
                        <span className="text-xs font-extrabold text-[#0E2342] bg-[#E6F0FD] px-2.5 py-1 rounded-full">
                          Jury Score: {sub.scores.totalScore} / 100
                        </span>
                      ) : (
                        <span className="text-xs text-[#5E7594] font-semibold">Under Review</span>
                      )}
                    </div>

                    <h4 className="text-base font-extrabold text-[#0E2342] mb-1">{sub.projectName || sub.title || sub.project}</h4>
                    <p className="text-xs text-[#5E7594] line-clamp-2 mb-3">{sub.tagline || sub.description || sub.solution}</p>

                    <div className="flex flex-col gap-1.5 text-xs text-[#5E7594] pt-3 border-t border-[#D4E1F1]">
                      <div><strong>Hackathon:</strong> {sub.hackathonName || sub.hackathon}</div>
                      <div><strong>Squad:</strong> {sub.teamName || sub.team || 'Solo'}</div>
                      {sub.scores?.totalScore > 0 && sub.feedback && (
                        <div className="mt-2 p-2.5 rounded-xl bg-[#E8F1FD] border border-[#C4D9F2] text-[11px] text-[#0E2342]">
                          <strong>Jury Feedback:</strong> "{sub.feedback}"
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-4 pt-3 border-t border-[#D4E1F1] text-xs font-bold text-[#2F6FED]">
                    {sub.frontendRepo && (
                      <a href={sub.frontendRepo} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                        <GitBranch size={13} /> Repo
                      </a>
                    )}
                    {sub.liveUrl && (
                      <a href={sub.liveUrl} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                        <LinkIcon size={13} /> Demo
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
        </>
      )}

    </div>
  );
};

export default Submissions;
