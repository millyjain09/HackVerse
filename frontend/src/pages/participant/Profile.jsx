import { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  MapPin, Mail, Globe, GitBranch, Link as LinkIcon, Briefcase, 
  GraduationCap, Edit2, Check, Code, Loader2, ShieldCheck, Sparkles, Trophy, Rocket, Plus, X
} from 'lucide-react';
import API from '../../app/api/axios';
import { loadUser } from '../../features/auth/authSlice';

const Profile = () => {
  const dispatch = useDispatch();
  const { user: authUser } = useSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [sprintsCount, setSprintsCount] = useState(0);
  const [submissionsCount, setSubmissionsCount] = useState(0);
  const [newSkill, setNewSkill] = useState('');

  const [profile, setProfile] = useState({
    name: authUser?.fullName || "Your Name",
    role: authUser?.role || "Participant",
    location: authUser?.location || "India",
    email: authUser?.email || "",
    bio: "Passionate builder and hackathon enthusiast.",
    skills: authUser?.skills?.length ? authUser.skills : ["React.js", "Node.js", "MongoDB"],
    education: {
      degree: authUser?.course || "B.Tech Computer Science",
      college: authUser?.college || "Your College",
      year: "Class of 2026"
    },
    socials: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      portfolio: "https://portfolio.dev"
    }
  });

  useEffect(() => {
    if (authUser) {
      queueMicrotask(() => {
        setProfile(prev => ({
          ...prev,
          name: authUser.fullName || prev.name,
          role: authUser.role || prev.role,
          location: authUser.location || prev.location,
          email: authUser.email || prev.email,
          skills: authUser.skills?.length ? authUser.skills : prev.skills,
          education: {
            ...prev.education,
            degree: authUser.course || prev.education.degree,
            college: authUser.college || prev.education.college
          }
        }));
      });

      const userId = authUser._id || authUser.id || localStorage.getItem('userId');
      if (userId) {
        API.get(`/team/user/${userId}`)
          .then(res => setSprintsCount(res.data?.teams?.length || 0))
          .catch(() => setSprintsCount(0));
        API.get(`/submissions/user/${userId}`)
          .then(res => setSubmissionsCount(Array.isArray(res.data) ? res.data.length : 0))
          .catch(() => setSubmissionsCount(0));
      }
    }
  }, [authUser]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await API.put('/auth/profile', {
        fullName: profile.name,
        college: profile.education.college,
        course: profile.education.degree,
        location: profile.location,
        skills: profile.skills
      });
      dispatch(loadUser());
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const completeness = useMemo(() => {
    const checks = [
      Boolean(profile.name && profile.name !== 'Your Name'),
      Boolean(profile.email),
      Boolean(profile.location),
      Boolean(profile.education.degree),
      Boolean(profile.education.college && profile.education.college !== 'Your College'),
      profile.skills.length > 0,
      Boolean(profile.bio),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [profile]);

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed || profile.skills.includes(trimmed)) return;
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setNewSkill('');
  };

  const removeSkill = (skillToRemove) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  return (
    <>
      <style>
        {`
          .profile-container { max-width: 1200px; margin: 0 auto; padding: 1.5rem 0.5rem; }
          .circle-profile-card {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(227, 239, 253, 0.74) 100%);
            backdrop-filter: blur(16px);
            border-radius: 24px;
            border: 1px solid rgba(196, 217, 242, 0.85);
            box-shadow: 0 10px 28px -8px rgba(14, 35, 66, 0.08);
            transition: all 0.25s ease;
          }
          .circle-profile-banner {
            height: 7rem;
            background: linear-gradient(135deg, #0E2342 0%, #163464 55%, #2F6FED 100%);
            position: relative;
          }
          .circle-avatar-container {
            width: 96px;
            height: 96px;
            background: #ffffff;
            padding: 4px;
            border-radius: 50%;
            margin-top: -48px;
            margin-bottom: 0.75rem;
            position: relative;
            z-index: 1;
            box-shadow: 0 4px 15px rgba(14, 35, 66, 0.14);
          }
          .circle-avatar-circle {
            border-radius: 50%;
            width: 100%;
            height: 100%;
            background: #0E2342;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 1.75rem;
          }
          .circle-edit-input {
            border: none;
            border-bottom: 2px solid rgba(14, 35, 66, 0.2);
            background: transparent;
            width: 100%;
            text-align: center;
            padding: 4px 8px;
            font-family: inherit;
          }
          .circle-edit-input:focus {
            outline: none;
            border-color: #2F6FED;
          }
          .circle-skill-tag {
            background: rgba(232, 241, 253, 0.9);
            color: #0E2342;
            border: 1px solid rgba(190, 212, 240, 0.9);
            font-weight: 600;
            padding: 0.4rem 0.85rem;
            border-radius: 20px;
            font-size: 0.85rem;
            transition: all 0.2s ease;
          }
          .circle-skill-tag:hover {
            border-color: #2F6FED;
            color: #1D4ED8;
            background: #FFFFFF;
          }
          .circle-stat-peach {
            background: linear-gradient(145deg, rgba(242, 247, 255, 0.94) 0%, rgba(214, 230, 252, 0.78) 100%);
            color: #0E2342;
            border-radius: 24px;
            padding: 1.75rem;
            border: 1px solid rgba(178, 206, 244, 0.85);
          }
        `}
      </style>

      <div className="profile-container">
        
        {/* Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h1 className="h3 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
              Developer Profile <Sparkles size={20} style={{ color: '#2F6FED' }} />
            </h1>
            <p className="text-muted small m-0">Manage your credentials, skills, and hackathon portfolio.</p>
          </div>
          <button 
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            disabled={isSaving}
            className={`d-flex align-items-center gap-2 py-2 px-4 rounded-pill fw-bold transition-all ${
              isEditing ? 'circle-btn-primary' : 'circle-btn-secondary'
            }`}
            style={{ fontSize: '13px' }}
          >
            {isSaving ? <Loader2 size={16} className="spinner-border spinner-border-sm" /> : (isEditing ? <><Check size={16} /> Save Changes</> : <><Edit2 size={16} /> Edit Profile</>)}
          </button>
        </div>

        {/* Quick Stats Strip */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="circle-profile-card p-3 d-flex align-items-center gap-3">
              <div className="p-2 rounded-3" style={{ background: '#E6F0FD', color: '#2F6FED' }}><Rocket size={20} /></div>
              <div>
                <div className="h5 fw-bold m-0" style={{ color: '#0E2342' }}>{sprintsCount}</div>
                <small className="text-muted fw-semibold">Active Sprints</small>
              </div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="circle-profile-card p-3 d-flex align-items-center gap-3">
              <div className="p-2 rounded-3" style={{ background: '#DCFCE7', color: '#15803D' }}><Trophy size={20} /></div>
              <div>
                <div className="h5 fw-bold m-0" style={{ color: '#0E2342' }}>{submissionsCount}</div>
                <small className="text-muted fw-semibold">Submissions</small>
              </div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="circle-profile-card p-3 d-flex align-items-center gap-3">
              <div className="p-2 rounded-3" style={{ background: '#EEF2FF', color: '#4338CA' }}><Code size={20} /></div>
              <div>
                <div className="h5 fw-bold m-0" style={{ color: '#0E2342' }}>{profile.skills.length}</div>
                <small className="text-muted fw-semibold">Tech Skills</small>
              </div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="circle-profile-card p-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <small className="fw-bold text-muted">Profile Strength</small>
                <small className="fw-bold" style={{ color: '#2F6FED' }}>{completeness}%</small>
              </div>
              <div className="progress" style={{ height: 7, borderRadius: 99, background: '#E2E8F0' }}>
                <div
                  className="progress-bar"
                  style={{ width: `${completeness}%`, background: 'linear-gradient(90deg, #0E2342, #2F6FED)', borderRadius: 99 }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Left Column */}
          <div className="col-12 col-lg-4">
            <div className="circle-profile-card overflow-hidden mb-4">
              <div className="circle-profile-banner">
                {authUser?.isVerified && (
                  <span
                    className="badge rounded-pill d-inline-flex align-items-center gap-1 position-absolute"
                    style={{ top: 12, right: 12, background: 'rgba(16, 185, 129, 0.2)', color: '#A7F3D0', border: '1px solid rgba(167, 243, 208, 0.4)', fontSize: 11, padding: '5px 10px' }}
                  >
                    <ShieldCheck size={13} /> Verified Builder
                  </span>
                )}
              </div>
              <div className="d-flex flex-column align-items-center px-4 pb-4 text-center">
                <div className="circle-avatar-container">
                  <div className="circle-avatar-circle">
                    {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                </div>
                
                {isEditing ? (
                  <div className="w-100">
                    <input className="circle-edit-input h5 fw-bold" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} />
                    <input className="circle-edit-input text-muted small fw-bold mt-1" value={profile.role} readOnly />
                  </div>
                ) : (
                  <>
                    <h2 className="h5 fw-bold m-0 text-dark">{profile.name}</h2>
                    <span className="circle-chip circle-chip-mint mt-2 fw-bold text-uppercase">
                      {profile.role}
                    </span>
                  </>
                )}
                
                <div className="w-100 mt-4 pt-3 border-top text-start">
                  <p className="d-flex align-items-center gap-2 small text-muted mb-2">
                    <MapPin size={16} style={{ color: '#2F6FED' }}/> 
                    {isEditing ? <input className="circle-edit-input text-start" value={profile.location} onChange={(e) => setProfile({...profile, location: e.target.value})}/> : profile.location}
                  </p>
                  <p className="d-flex align-items-center gap-2 small text-muted mb-0">
                    <Mail size={16} style={{ color: '#2F6FED' }}/> 
                    <span className="text-truncate">{profile.email}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Socials */}
            <div className="circle-profile-card p-4">
              <h5 className="h6 fw-bold mb-3 text-dark">Developer Links</h5>
              <div className="d-flex flex-column gap-3">
                {[ { icon: GitBranch, label: 'GitHub', val: 'github' }, { icon: LinkIcon, label: 'LinkedIn', val: 'linkedin' }, { icon: Globe, label: 'Portfolio', val: 'portfolio' } ].map(s => (
                  <div key={s.label} className="d-flex align-items-center gap-3">
                    <div className="p-2 rounded-3" style={{ background: '#E6F0FD', color: '#0E2342' }}><s.icon size={18} /></div>
                    <div className="flex-grow-1 min-w-0">
                      <small className="d-block text-muted text-uppercase fw-bold" style={{ fontSize: '10px' }}>{s.label}</small>
                      {isEditing ? (
                        <input className="circle-edit-input text-start small fw-bold" value={profile.socials[s.val]} onChange={(e) => setProfile({...profile, socials: {...profile.socials, [s.val]: e.target.value}})} />
                      ) : (
                        <a href={profile.socials[s.val]} target="_blank" rel="noreferrer" className="fw-bold text-dark text-decoration-none d-block text-truncate small">
                          {profile.socials[s.val]}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="col-12 col-lg-8">
            <div className="circle-profile-card p-4 mb-4">
              <h5 className="h6 fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                <Briefcase size={18} style={{ color: '#2F6FED' }}/> About Me
              </h5>
              {isEditing ? (
                <textarea 
                  className="form-control circle-input" 
                  rows="3" 
                  value={profile.bio} 
                  onChange={(e) => setProfile({...profile, bio: e.target.value})} 
                  style={{ background: '#F4F6F8', borderRadius: '16px', border: '1px solid #E2E8F0' }}
                />
              ) : (
                <p className="text-muted small lh-lg m-0">{profile.bio}</p>
              )}
            </div>

            <div className="circle-profile-card p-4 mb-4">
              <h5 className="h6 fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                <Code size={18} style={{ color: '#2F6FED' }}/> Tech Stack &amp; Skills
              </h5>
              {isEditing ? (
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex gap-2">
                    <input
                      className="form-control circle-input"
                      placeholder="Add a skill (e.g. TypeScript)"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                    />
                    <button type="button" onClick={addSkill} className="circle-btn-primary px-3" style={{ minHeight: 40 }}>
                      <Plus size={16} /> Add
                    </button>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {profile.skills.map((s) => (
                      <span key={s} className="circle-skill-tag d-inline-flex align-items-center gap-1">
                        {s}
                        <button
                          type="button"
                          onClick={() => removeSkill(s)}
                          className="border-0 bg-transparent p-0 d-inline-flex text-danger"
                          aria-label={`Remove ${s}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {profile.skills.map(s => <span key={s} className="circle-skill-tag">{s}</span>)}
                </div>
              )}
            </div>

            <div className="row g-4">
              <div className="col-12 col-md-6">
                <div className="circle-profile-card p-4 h-100">
                  <h5 className="h6 fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                    <GraduationCap size={18} style={{ color: '#2F6FED' }}/> Education
                  </h5>
                  {isEditing ? (
                    <div className="d-flex flex-column gap-2">
                      <input className="circle-edit-input text-start" value={profile.education.degree} onChange={(e) => setProfile({...profile, education: {...profile.education, degree: e.target.value}})}/>
                      <input className="circle-edit-input text-start" value={profile.education.college} onChange={(e) => setProfile({...profile, education: {...profile.education, college: e.target.value}})}/>
                    </div>
                  ) : (
                    <>
                      <p className="fw-bold text-dark m-0">{profile.education.degree}</p>
                      <p className="text-muted small m-0">{profile.education.college}</p>
                      <small className="text-muted fw-bold d-block mt-1">{profile.education.year}</small>
                    </>
                  )}
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="circle-stat-peach h-100 d-flex flex-column justify-content-center">
                  <h5 className="h6 fw-bold mb-3 text-dark">Hackathon Milestones</h5>
                  <div className="d-flex align-items-baseline gap-2 mb-2">
                    <span className="display-6 fw-bold" style={{ color: '#2F6FED' }}>{sprintsCount}</span> 
                    <span className="small text-muted fw-bold">Active Sprints Enrolled</span>
                  </div>
                  <div className="d-flex align-items-baseline gap-2">
                    <span className="display-6 fw-bold" style={{ color: '#0E2342' }}>{submissionsCount}</span> 
                    <span className="small text-muted fw-bold">Verified Submission{submissionsCount === 1 ? '' : 's'} Submitted</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
