import { useState, useEffect } from 'react';
import { Target, CheckCircle, Clock, ChevronRight, LayoutTemplate, Zap, Loader2, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../../services/api';

const ApplicationTracker = () => {
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth.user);
  const userId = authUser?._id || authUser?.id || localStorage.getItem('userId');

  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        setIsLoading(true);
        const [hackathonsRes, teamsRes] = await Promise.all([
          api.get('/hackathons'),
          userId ? api.get(`/team/user/${userId}`).catch(() => ({ data: { teams: [] } })) : Promise.resolve({ data: { teams: [] } })
        ]);

        const hackathons = hackathonsRes.data || [];
        const userTeams = teamsRes.data?.teams || [];

        // Build tracked applications based on hackathons and user's enrolled teams
        let mapped = [];

        if (userTeams.length > 0) {
          mapped = userTeams.map((team, idx) => {
            const h = hackathons.find(hack => hack._id?.toString() === team.hackathonId || hack.name === team.hackathonName) || hackathons[0] || {};
            const isCompleted = h.status === 'Completed';
            const isOngoing = h.status === 'Ongoing';

            const defaultSteps = [
              { title: "Registration", date: h.registrationDeadline || "10 Jun", status: "completed" },
              { title: "Team Formation", date: "Assemble", status: team.members?.length > 1 ? "completed" : "active" },
              { title: "Round 1: Ideation", date: h.startDate || "15 Jun", status: isOngoing ? "active" : (isCompleted ? "completed" : "upcoming") },
              { title: "Dev Sprint", date: "Build", status: isCompleted ? "completed" : (isOngoing ? "upcoming" : "upcoming") },
              { title: "Final Evaluation", date: h.endDate || "30 Jun", status: isCompleted ? "completed" : "upcoming" }
            ];

            return {
              id: team._id || idx,
              name: team.hackathonName || h.name || "Active Hackathon",
              role: (team.leader === userId || team.leader?._id === userId) ? "Team Lead" : "Member",
              teamName: team.name,
              inviteCode: team.inviteCode,
              status: h.status || 'Active',
              steps: (h.stages && h.stages.length > 0) ? h.stages.map((st, sIdx) => ({
                title: st.title,
                date: st.date,
                status: sIdx === 0 ? 'completed' : (sIdx === 1 ? (isOngoing ? 'active' : 'upcoming') : 'upcoming')
              })) : defaultSteps
            };
          });
        }

        // If no user teams yet, show the ongoing/upcoming hackathons so the participant has full context
        if (mapped.length === 0 && hackathons.length > 0) {
          mapped = hackathons.slice(0, 2).map((h, idx) => ({
            id: h._id || idx,
            name: h.name,
            role: "Participant",
            teamName: "Not yet in a team",
            status: h.status,
            steps: [
              { title: "Registration", date: h.registrationDeadline || "Open", status: "active" },
              { title: "Team Assembly", date: "Upcoming", status: "upcoming" },
              { title: "Kickoff", date: h.startDate || "Upcoming", status: "upcoming" },
              { title: "Final Submission", date: h.endDate || "Upcoming", status: "upcoming" }
            ]
          }));
        }

        setApplications(mapped);
      } catch (err) {
        console.error('Error fetching tracked applications:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadApplications();
  }, [userId]);

  // Helper function to render the calendar node matching the reference UI
  const renderCalendarNode = (dateString, status) => {
    let day = "15";
    let month = "JUN";

    if (dateString) {
      const parts = dateString.split(' ');
      if (parts.length >= 2) {
        month = parts[0].substring(0, 3).toUpperCase();
        day = parts[1].replace(/[^0-9]/g, '') || "15";
      } else {
        day = dateString.substring(0, 3);
        month = "DATE";
      }
    }

    const styles = {
      completed: {
        container: "border shadow-sm",
        borderColor: "#cbd5e1",
        top: "text-white", 
        topBg: "#0f172a", 
        bottom: "text-secondary", 
        bottomBg: "#f8fafc" 
      },
      active: {
        container: "border shadow scale-110",
        borderColor: "#bfdbfe",
        top: "text-white", 
        topBg: "#2F6FED", 
        bottom: "text-dark", 
        bottomBg: "#e2f0fb" 
      },
      upcoming: {
        container: "border shadow-sm",
        borderColor: "#e2e8f0",
        top: "text-secondary", 
        topBg: "#e2e8f0", 
        bottom: "text-secondary", 
        bottomBg: "#f8fafc" 
      }
    };

    const currentStyle = styles[status] || styles.upcoming;

    return (
      <div 
        className={`d-flex flex-column rounded-3 overflow-hidden ${currentStyle.container}`}
        style={{ 
          width: '3.5rem', 
          borderColor: currentStyle.borderColor,
          transition: 'all 0.3s'
        }}
      >
        <div 
          className={`w-100 text-center py-1 fw-bold lh-1 ${currentStyle.top}`} 
          style={{ fontSize: '1rem', backgroundColor: currentStyle.topBg || '' }}
        >
          {day}
        </div>
        <div 
          className={`w-100 text-center py-1 fw-bold text-uppercase ${currentStyle.bottom}`}
          style={{ fontSize: '10px', letterSpacing: '0.1em', backgroundColor: currentStyle.bottomBg || '' }}
        >
          {month}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Loader2 className="spinner-border text-primary" size={40} />
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          .tracker-container { max-width: 1200px; margin: 0 auto; padding: 1.5rem 0.5rem; width: 100%; min-width: 0; box-sizing: border-box; }
          .tracker-card {
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(227, 239, 253, 0.74) 100%);
            backdrop-filter: blur(16px);
            border-radius: 24px;
            border: 1px solid rgba(196, 217, 242, 0.85);
            box-shadow: 0 10px 28px -8px rgba(14, 35, 66, 0.08);
            transition: all 0.25s ease;
            overflow: hidden;
            max-width: 100%;
          }
          .tracker-card:hover {
            box-shadow: 0 14px 36px -8px rgba(14, 35, 66, 0.14);
            border-color: rgba(155, 190, 232, 0.95);
          }
          .timeline-line { border-top: 3px solid #0E2342; }
          .timeline-dashed { border-top: 3px dashed #CBD5E1; }
          .custom-scrollbar::-webkit-scrollbar { height: 6px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: rgba(7, 61, 71, 0.04); border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 10px; }
        `}
      </style>

      <div className="tracker-container">
        
        {/* ================= HEADER ================= */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="h3 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
              Application Tracker <Target size={24} style={{ color: '#2F6FED' }} />
            </h1>
            <p className="text-muted small m-0">Monitor your registration status, milestones, and upcoming sprint deadlines.</p>
          </div>
          <button 
            onClick={() => navigate('/participant/explorer')} 
            className="circle-btn-secondary d-none d-md-flex align-items-center gap-2 py-2 px-3"
            style={{ fontSize: '13px' }}
          >
            <Compass size={16} /> Explore Hackathons
          </button>
        </div>

        {/* ================= APPLICATIONS LIST ================= */}
        {applications.length === 0 ? (
          <div className="tracker-card p-5 text-center">
            <h3 className="h5 fw-bold mb-2 text-dark">No Active Applications Found</h3>
            <p className="text-muted small mb-4">Register for an upcoming hackathon to track milestones here.</p>
            <button onClick={() => navigate('/participant/explorer')} className="circle-btn-primary px-4 py-2">
              <Compass size={16} className="me-2" /> Explore Hackathons
            </button>
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            {applications.map((app) => (
              <div key={app.id} className="tracker-card p-4 p-md-4 position-relative">
                
                {/* Application Header Meta */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4 pb-3 border-bottom">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h2 className="h5 fw-bold text-dark m-0">{app.name}</h2>
                      <span className="circle-chip circle-chip-mint fw-bold">
                        {app.role}
                      </span>
                    </div>
                    <p className="text-muted small m-0">
                      Squad: <span className="text-dark fw-bold">{app.teamName}</span>
                      {app.inviteCode && <span className="ms-3 text-muted">Invite Code: <strong className="text-dark">{app.inviteCode}</strong></span>}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => navigate('/participant/team')} 
                    className="circle-btn-secondary d-flex align-items-center gap-2 py-2 px-3"
                    style={{ fontSize: '12px' }}
                  >
                    <LayoutTemplate size={14} /> Team Workspace <ChevronRight size={14} />
                  </button>
                </div>

                {/* Milestone Stepper / Horizontal Progress */}
                <div className="overflow-x-auto pb-2 custom-scrollbar w-100 max-w-full">
                  <div className="d-flex align-items-start justify-content-between position-relative" style={{ minWidth: '600px', padding: '0 10px' }}>
                    
                    {app.steps.map((step, idx) => {
                      const isLast = idx === app.steps.length - 1;
                      const nextStep = app.steps[idx + 1];

                      return (
                        <div key={idx} className="d-flex align-items-center flex-grow-1 position-relative" style={{ flex: isLast ? '0 0 auto' : '1 1 0%' }}>
                          
                          {/* Milestone Node */}
                          <div className="d-flex flex-column align-items-center position-relative z-1" style={{ width: '120px' }}>
                            <div className="mb-2">
                              {renderCalendarNode(step.date, step.status)}
                            </div>
                            
                            <h4 className="fw-bold text-center m-0 mb-1 text-dark" style={{ fontSize: '0.8rem' }}>
                              {step.title}
                            </h4>
                            
                            <span 
                              className={`small fw-bold text-uppercase d-flex align-items-center gap-1 ${
                                step.status === 'completed' ? 'text-success' : 
                                step.status === 'active' ? 'text-primary' : 'text-muted'
                              }`} 
                              style={{ fontSize: '10px', letterSpacing: '0.05em' }}
                            >
                              {step.status === 'completed' && <><CheckCircle size={11} /> Done</>}
                              {step.status === 'active' && <><Zap size={11} /> Active</>}
                              {step.status === 'upcoming' && <><Clock size={11} /> Upcoming</>}
                            </span>
                          </div>

                          {/* Connecting Line to Next Node */}
                          {!isLast && (
                            <div 
                              className={`flex-grow-1 mx-2 ${
                                step.status === 'completed' && (nextStep?.status === 'completed' || nextStep?.status === 'active')
                                    ? 'timeline-line' 
                                    : 'timeline-dashed'
                              }`} 
                              style={{ height: '3px', marginTop: '-2.5rem' }}
                            />
                          )}

                        </div>
                      );
                    })}

                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </>
  );
};

export default ApplicationTracker;
