import { useState, useEffect } from 'react';
import {
  CheckCircle, GitBranch, Send, Search, X, LogOut, Loader2, Menu, ShieldCheck, XCircle
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout, loadUser } from '../../features/auth/authSlice';
import { api } from '../../services/api';
import { getSubmissions, scoreSubmission } from '../../services/submissionAPI';
import HeroMetricCard from '../../components/common/circle/HeroMetricCard';
import WarmGaugeCard from '../../components/common/circle/WarmGaugeCard';

const JudgeDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth.user);
  const judgeId = authUser?._id || authUser?.id || localStorage.getItem('userId');
  const judgeName = authUser?.fullName || authUser?.name || 'Judge';

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [evaluatingSub, setEvaluatingSub] = useState(null);
  const [scores, setScores] = useState({
    innovation: 20,
    uiUx: 20,
    techStack: 20,
    feasibility: 20
  });
  const [feedback, setFeedback] = useState('');
  const [isSubmittingScore, setIsSubmittingScore] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [respondingInvite, setRespondingInvite] = useState(false);

  const isPendingInvite = authUser?.status === 'pending';

  const handleInvitationResponse = async (action) => {
    setRespondingInvite(true);
    try {
      await api.post('/auth/judge-invitation/respond', { action });
      if (action === 'accept') {
        await dispatch(loadUser());
      } else {
        await dispatch(logout());
        navigate('/login');
      }
    } catch (err) {
      console.error('Failed to respond to invitation:', err);
    } finally {
      setRespondingInvite(false);
    }
  };

  const loadSubmissions = async () => {
    try {
      const data = await getSubmissions();
      setSubmissions(data || []);
    } catch (err) {
      console.error('Error fetching submissions for judge:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    getSubmissions()
      .then(data => {
        if (mounted) {
          setSubmissions(data || []);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('Error fetching submissions for judge:', err);
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const openEvaluationModal = (sub) => {
    setEvaluatingSub(sub);
    setScores({
      innovation: sub.scores?.innovation || 20,
      uiUx: sub.scores?.uiUx || 20,
      techStack: sub.scores?.techStack || 20,
      feasibility: sub.scores?.feasibility || 20
    });
    setFeedback(sub.feedback || '');
    setSuccessMsg('');
  };

  const closeEvaluationModal = () => {
    setEvaluatingSub(null);
  };

  const handleScoreChange = (rubric, val) => {
    const num = Math.min(25, Math.max(0, Number(val) || 0));
    setScores(prev => ({ ...prev, [rubric]: num }));
  };

  const totalScore = scores.innovation + scores.uiUx + scores.techStack + scores.feasibility;

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    if (!evaluatingSub) return;
    setIsSubmittingScore(true);

    try {
      await scoreSubmission(evaluatingSub._id || evaluatingSub.id, {
        scores: { ...scores, totalScore },
        feedback,
        judgeId,
        judgeName
      });

      setSuccessMsg('Evaluation recorded successfully!');
      setTimeout(() => {
        closeEvaluationModal();
        loadSubmissions();
      }, 1200);
    } catch (err) {
      console.error('Failed to submit evaluation:', err);
    } finally {
      setIsSubmittingScore(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const filteredSubmissions = submissions.filter(s => {
    const matchSearch = (s.project || s.title || '').toLowerCase().includes(search.toLowerCase()) ||
                        (s.team || '').toLowerCase().includes(search.toLowerCase()) ||
                        (s.hackathon || '').toLowerCase().includes(search.toLowerCase());

    if (filterStatus === 'Evaluated') return matchSearch && (s.scores?.totalScore || 0) > 0;
    if (filterStatus === 'Pending') return matchSearch && (!s.scores?.totalScore || s.scores.totalScore === 0);
    return matchSearch;
  });

  const totalAssigned = submissions.length;
  const evaluatedCount = submissions.filter(s => (s.scores?.totalScore || 0) > 0).length;
  const pendingCount = totalAssigned - evaluatedCount;
  const progressPercent = totalAssigned > 0 ? Math.round((evaluatedCount / totalAssigned) * 100) : 0;

  return (
    <div className="circle-app-wrapper">
      <div className="circle-outer-shell">

        {/* Mobile Header Bar — Visible only on mobile (< 768px) */}
        <header className="circle-mobile-header" aria-label="Judge Mobile Navigation Bar">
          <div
            className="circle-mobile-header-brand"
            onClick={() => navigate('/judge/dashboard')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') navigate('/judge/dashboard'); }}
          >
            <div className="circle-logo-badge" style={{ width: 34, height: 34 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ width: 18, height: 18 }}>
                <circle cx="12" cy="12" r="3" fill="currentColor" />
                <circle cx="12" cy="5" r="2" fill="currentColor" />
                <circle cx="12" cy="19" r="2" fill="currentColor" />
                <circle cx="5" cy="12" r="2" fill="currentColor" />
                <circle cx="19" cy="12" r="2" fill="currentColor" />
              </svg>
            </div>
            <span>Jury Portal</span>
          </div>

          <button
            className="circle-mobile-header-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open jury navigation menu"
            type="button"
          >
            <Menu size={22} />
          </button>
        </header>

        {/* Backdrop for Mobile Drawer */}
        {mobileOpen && (
          <div
            className="circle-sidebar-backdrop"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar backdrop"
            role="button"
            tabIndex={-1}
          />
        )}

        <aside className={`circle-sidebar ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Judge navigation">
          <div className="circle-sidebar-header">
            <div className="circle-sidebar-logo" onClick={() => navigate('/judge/dashboard')}>
              <div className="circle-logo-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                  <circle cx="12" cy="5" r="2" fill="currentColor" />
                  <circle cx="12" cy="19" r="2" fill="currentColor" />
                  <circle cx="5" cy="12" r="2" fill="currentColor" />
                  <circle cx="19" cy="12" r="2" fill="currentColor" />
                </svg>
              </div>
              <span className="circle-logo-text">Jury</span>
            </div>

            <button
              className="circle-sidebar-close-btn"
              onClick={() => setMobileOpen(false)}
              title="Close Menu"
              aria-label="Close Menu"
              type="button"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="circle-sidebar-nav" aria-label="Jury filter navigation">
            <button
              className={`circle-nav-btn ${filterStatus === 'All' ? 'active' : ''}`}
              onClick={() => { setFilterStatus('All'); setMobileOpen(false); }}
              type="button"
            >
              <div className="circle-icon-box">
                <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
              </div>
              <span className="circle-nav-label">JURY</span>
            </button>
            <button
              className={`circle-nav-btn ${filterStatus === 'Pending' ? 'active' : ''}`}
              onClick={() => { setFilterStatus('Pending'); setMobileOpen(false); }}
              type="button"
            >
              <div className="circle-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
              </div>
              <span className="circle-nav-label">QUEUE</span>
            </button>
            <button
              className={`circle-nav-btn ${filterStatus === 'Evaluated' ? 'active' : ''}`}
              onClick={() => { setFilterStatus('Evaluated'); setMobileOpen(false); }}
              type="button"
            >
              <div className="circle-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <span className="circle-nav-label">SCORED</span>
            </button>
          </nav>

          <div className="circle-sidebar-bottom">
            <div className="circle-user-avatar-wrap" title={judgeName}>
              <div className="circle-user-avatar">{judgeName.charAt(0).toUpperCase()}</div>
              <span className="circle-online-dot"></span>
            </div>
            <button className="circle-logout-btn" onClick={handleLogout} title="Log Out" aria-label="Log Out" type="button">
              <LogOut size={16} />
            </button>
          </div>
        </aside>

        <div className="circle-main-column">
          {/* Top Navbar */}
          <header className="circle-topbar">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-sm font-extrabold text-[#0E2342] truncate">Judge Panel</span>
              <span className={`circle-chip ${isPendingInvite ? 'circle-chip-amber' : 'circle-chip-mint'}`}>
                {isPendingInvite ? 'Invitation Pending' : 'Approved Judge'}
              </span>
            </div>

            <nav className="circle-top-tabs" aria-label="Judge top navigation">
              <Link to="/" className="circle-top-tab">Home</Link>
              <Link to="/hackathons" className="circle-top-tab">Hackathons</Link>
              <button
                type="button"
                onClick={() => setFilterStatus('All')}
                className={`circle-top-tab ${filterStatus === 'All' ? 'active' : ''}`}
              >
                All Projects
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('Pending')}
                className={`circle-top-tab ${filterStatus === 'Pending' ? 'active' : ''}`}
              >
                Needs Review
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('Evaluated')}
                className={`circle-top-tab ${filterStatus === 'Evaluated' ? 'active' : ''}`}
              >
                Scored
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <div className="circle-members-stack">
                <div className="circle-avatar-group">
                  <span className="circle-mini-avatar circle-av-2">{judgeName.charAt(0).toUpperCase()}</span>
                </div>
                <span className="circle-members-label">{judgeName}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="circle-btn-icon"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          </header>

          <main className="circle-floating-panel">
            {isPendingInvite ? (
              <div className="circle-card max-w-2xl mx-auto w-full text-center py-10 px-6 flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#E6F0FD] text-[#0E2342] flex items-center justify-center">
                  <ShieldCheck size={28} />
                </div>
                <h2 className="text-xl font-extrabold text-[#0E2342] m-0">Judge Panel Invitation</h2>
                <p className="text-sm text-[#5E7594] max-w-md m-0">
                  You have been invited to join as a judge. Accept this invitation to activate your judge account and start evaluating hackathon submissions.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                  <button
                    type="button"
                    disabled={respondingInvite}
                    onClick={() => handleInvitationResponse('accept')}
                    className="circle-btn-primary"
                  >
                    {respondingInvite ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                    Accept Invitation
                  </button>
                  <button
                    type="button"
                    disabled={respondingInvite}
                    onClick={() => handleInvitationResponse('decline')}
                    className="circle-btn-secondary"
                  >
                    <XCircle size={16} />
                    Decline
                  </button>
                </div>
              </div>
            ) : (
            <>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <HeroMetricCard
                  title="Evaluations Completed"
                  value={`${evaluatedCount} / ${totalAssigned}`}
                  stats={[
                    { label: "Pending Review", value: pendingCount, icon: "star" },
                    { label: "Completion", value: `${progressPercent}%`, icon: "trend" }
                  ]}
                  ctaText="VIEW ALL QUEUE >"
                  onCtaClick={() => setFilterStatus('All')}
                />
              </div>

              <div className="lg:col-span-5">
                <WarmGaugeCard
                  title="Jury Review Velocity"
                  value={`${progressPercent}%`}
                  badge="+5"
                  status="Active"
                  description="Real-time rubrics submitted"
                  ctaText="REVIEW QUEUE"
                  onCtaClick={() => setFilterStatus('Pending')}
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-6">
              <div className="relative w-full md:w-96">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5E7594] z-10" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects, teams or hackathons..."
                  aria-label="Search projects, teams or hackathons"
                  className="circle-input circle-input-search pl-11"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {['All', 'Pending', 'Evaluated'].map(status => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    type="button"
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                      filterStatus === status
                        ? 'bg-[#0E2342] text-white border-[#0E2342] shadow-sm'
                        : 'bg-white/85 text-[#334B6B] border-[#C4D9F2] hover:bg-white'
                    }`}
                  >
                    {status === 'All' ? 'All Projects' : (status === 'Pending' ? 'Needs Review' : 'Scored')}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-12 flex justify-center items-center">
                <Loader2 size={32} className="animate-spin text-[#2F6FED]" />
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="circle-card text-center py-12">
                <p className="text-sm font-semibold text-[#5E7594]">No submissions found matching your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSubmissions.map((sub) => {
                  const isScored = (sub.scores?.totalScore || 0) > 0;
                  return (
                    <div key={sub._id || sub.id} className="circle-card flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className={`circle-chip ${isScored ? 'circle-chip-mint' : 'circle-chip-peach'}`}>
                            {isScored ? 'Evaluated' : 'Pending Review'}
                          </span>
                          {isScored && (
                            <span className="text-xs font-black text-[#0E2342]">
                              {sub.scores?.totalScore} / 100
                            </span>
                          )}
                        </div>

                        <h4 className="text-base font-extrabold text-[#0E2342] mb-1">{sub.project || sub.title}</h4>
                        <p className="text-xs text-[#5E7594] line-clamp-2 mb-3">{sub.tagline || sub.description || "Project deliverable"}</p>

                        <div className="flex flex-col gap-1.5 text-xs text-[#5E7594] pt-3 border-t border-[#D4E1F1]">
                          <div><strong className="text-[#0E2342]">Team:</strong> {sub.team || sub.teamName || "Solo"}</div>
                          <div><strong className="text-[#0E2342]">Hackathon:</strong> {sub.hackathon || sub.hackathonName}</div>
                          {sub.repo && sub.repo !== '--' && (
                            <a href={sub.repo} target="_blank" rel="noreferrer" className="text-[#2F6FED] hover:underline flex items-center gap-1 font-semibold mt-1">
                              <GitBranch size={13} /> View Codebase
                            </a>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => openEvaluationModal(sub)}
                        type="button"
                        className={`mt-4 w-full py-2.5 rounded-full font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 ${
                          isScored
                            ? 'bg-white/90 text-[#0E2342] border border-[#BED4F0] hover:bg-white'
                            : 'bg-[#0E2342] text-white border border-[#0E2342] hover:bg-[#183868] shadow-sm'
                        }`}
                      >
                        {isScored ? "Update Evaluation" : "Score Project"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            </>
            )}
          </main>
        </div>

      </div>

      {evaluatingSub && (
        <div className="fixed inset-0 bg-[#0E2342]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-7 shadow-2xl border border-[#D4E1F1] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6EEF8]">
              <div>
                <h3 className="text-lg font-extrabold text-[#0E2342]">{evaluatingSub.project || evaluatingSub.title}</h3>
                <p className="text-xs text-[#5E7594]">Jury Rubric &bull; {evaluatingSub.team || evaluatingSub.teamName}</p>
              </div>
              <button onClick={closeEvaluationModal} className="p-1.5 rounded-full hover:bg-[#F1F6FC] border-none bg-transparent cursor-pointer" type="button" aria-label="Close modal">
                <X size={20} className="text-[#5E7594]" />
              </button>
            </div>

            {successMsg && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle size={16} /> {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmitEvaluation} className="flex flex-col gap-5 mt-5">
              {[
                { key: 'innovation', label: 'Innovation & Originality', desc: 'Uniqueness of idea & problem solved' },
                { key: 'uiUx', label: 'UI / UX Design', desc: 'Aesthetic polish, usability & layout' },
                { key: 'techStack', label: 'Technical Architecture', desc: 'Code quality, stability & tech execution' },
                { key: 'feasibility', label: 'Feasibility & Impact', desc: 'Commercial viability & completeness' }
              ].map(rubric => (
                <div key={rubric.key} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs font-bold text-[#0E2342]">
                    <span>{rubric.label}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F0FD] text-[#1D4ED8] font-extrabold">
                      {scores[rubric.key]} / 25
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="25"
                    value={scores[rubric.key]}
                    onChange={(e) => handleScoreChange(rubric.key, e.target.value)}
                    className="w-full accent-[#0E2342] cursor-pointer"
                  />
                  <span className="text-[11px] text-[#5E7594]">{rubric.desc}</span>
                </div>
              ))}

              <div className="p-4 rounded-2xl bg-[#E8F1FD] border border-[#C4D9F2] flex items-center justify-between mt-2">
                <div>
                  <span className="text-xs font-bold text-[#0E2342] block">Composite Score</span>
                  <span className="text-[11px] text-[#5E7594]">Sum of 4 evaluation dimensions</span>
                </div>
                <span className="text-3xl font-extrabold text-[#0E2342]">{totalScore} <span className="text-xs text-[#5E7594]">/ 100</span></span>
              </div>

              <div>
                <label className="text-xs font-bold text-[#0E2342] block mb-1">Jury Notes &amp; Constructive Feedback</label>
                <textarea
                  rows="3"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Share feedback, technical highlights, or advice for the team..."
                  className="circle-input"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E6EEF8]">
                <button
                  type="button"
                  onClick={closeEvaluationModal}
                  className="circle-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingScore}
                  className="circle-btn-primary"
                >
                  {isSubmittingScore ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  Submit Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JudgeDashboard;
