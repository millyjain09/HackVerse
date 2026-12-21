import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Calendar, MapPin, Users, Trophy, ChevronLeft, 
  Clock, ArrowRight, Award, Loader2 
} from 'lucide-react';
import { api } from '../../services/api';

const HackathonDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [hackathon, setHackathon] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get(`/hackathons/${id}`)
      .then(res => {
        setHackathon(res.data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Error fetching hackathon details:", err);
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <Loader2 className="animate-spin text-[#2F6FED]" size={40} />
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="circle-card text-center py-12">
        <h2 className="text-xl font-bold text-slate-800">Hackathon not found</h2>
        <button onClick={() => navigate(-1)} className="circle-btn-primary mt-4">Go Back</button>
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const startDate = new Date(hackathon.startDate);
  const endDate = new Date(hackathon.endDate);
  const deadlineDate = hackathon.registrationDeadline ? new Date(hackathon.registrationDeadline) : null;
  
  let dynamicStatus = 'Expired';
  if (today < startDate) dynamicStatus = 'Upcoming';
  else if (today >= startDate && today <= endDate) dynamicStatus = 'Ongoing';

  const isRegistrationClosed = deadlineDate ? today > deadlineDate : false;

  const formatDisplayDate = (start, end) => {
    if (!start || !end) return "Dates TBA";
    const sDate = new Date(start);
    const eDate = new Date(end);
    const sMonth = sDate.toLocaleString('default', { month: 'short' });
    const sDay = sDate.getDate();
    const eMonth = eDate.toLocaleString('default', { month: 'short' });
    const eDay = eDate.getDate();
    return sMonth === eMonth ? `${sMonth} ${sDay} - ${eDay}` : `${sMonth} ${sDay} - ${eMonth} ${eDay}`;
  };

  const objectives = hackathon.objectives?.length > 0 ? hackathon.objectives : ["Build working prototype solutions.", "Collaborate with cross-functional talent."];
  const benefits = hackathon.benefits?.length > 0 ? hackathon.benefits : ["Participation Certificates", "Networking & Career Opportunities", "Mentorship Access"];
  const stages = hackathon.stages?.length > 0 ? hackathon.stages : [];
  const organizers = hackathon.organizers?.length > 0 ? hackathon.organizers : [];

  return (
    <div className="flex flex-col gap-6">

      {/*  */}
      <div className="circle-hero-card p-8 text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
        <div className="z-10 max-w-2xl">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs font-semibold text-blue-200 hover:text-white transition mb-4 bg-transparent border-none cursor-pointer p-0"
          >
            <ChevronLeft size={16} /> Back to Explorer
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className={`circle-chip ${isRegistrationClosed ? 'circle-chip-peach' : 'circle-chip-mint'}`}>
              {isRegistrationClosed ? 'Registration Closed' : dynamicStatus}
            </span>
            <span className="text-xs text-blue-200 font-semibold">
              {hackathon.tags && hackathon.tags.join(' • ')}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mt-2 mb-3">
            {hackathon.name}
          </h1>

          <div className="flex flex-wrap items-center gap-4 mt-5 text-xs font-bold text-blue-50">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15">
              <Calendar size={14} /> {formatDisplayDate(hackathon.startDate, hackathon.endDate)}
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15">
              <MapPin size={14} /> {hackathon.mode || "Online"}
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15">
              <Trophy size={14} className="text-amber-300" /> {hackathon.prize || "$10,000"} Prize
            </span>
          </div>
        </div>

        <div className="z-10 bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-3xl flex flex-col items-center gap-3 w-full md:w-72 shrink-0">
          <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider">Registration Deadline</span>
          <div className="text-lg font-extrabold text-white">
            {deadlineDate ? deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Open"}
          </div>

          <button 
            onClick={() => navigate(`/participant/register/${hackathon._id}`, { state: { hackathonName: hackathon.name } })}
            disabled={isRegistrationClosed || dynamicStatus === 'Expired'}
            className={`w-full py-3 rounded-full font-bold text-xs uppercase tracking-wider transition border-none cursor-pointer flex items-center justify-center gap-2 ${
              isRegistrationClosed || dynamicStatus === 'Expired'
                ? 'bg-slate-700/50 text-slate-400 cursor-not-allowed'
                : 'bg-white text-[#0E2342] hover:bg-[#E6F0FD] shadow-lg'
            }`}
          >
            {isRegistrationClosed ? 'Registration Closed' : 'Register Now'} <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Main Content Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Section 1: Overview & Objectives */}
          <div className="circle-card p-6 sm:p-7">
            <h3 className="text-xl font-extrabold text-[#0E2342] mb-3 tracking-tight">All That You Need to Know</h3>
            <p className="text-sm text-[#334B6B] leading-relaxed mb-6">
              {hackathon.overview || "Bringing together visionaries in artificial intelligence, cloud architectures, and full-stack software engineering to build impactful digital solutions."}
            </p>

            <h4 className="text-xs font-bold text-[#5E7594] uppercase tracking-wider mb-3">Key Objectives</h4>
            <ul className="text-sm text-[#334B6B] flex flex-col gap-2.5 pl-5 list-disc m-0">
              {objectives.map((obj, i) => (
                <li key={i} className="leading-relaxed">{obj}</li>
              ))}
            </ul>
          </div>

          {/* Section 2: Prizes & Benefits */}
          <div className="circle-card p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <span className="text-xs font-bold text-[#5E7594] uppercase tracking-wider block mb-1">Rewards &amp; Perks</span>
                <h3 className="text-xl font-extrabold text-[#0E2342] tracking-tight m-0">Prizes &amp; Benefits</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#E6F0FD] text-[#0E2342] text-xs font-extrabold border border-[#C4D9F2]">
                Prize Pool: {hackathon.prize || '$10,000 USD'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {benefits.map((benefit, i) => (
                <div key={i} className="benefit-item">
                  <div className="benefit-icon-box">
                    <Award size={20} strokeWidth={2.2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#0E2342] mb-1 leading-snug">
                      {benefit}
                    </p>
                    <span className="text-[11px] font-semibold text-[#5E7594]">Verified Participant Award</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Stages & Timeline */}
          <div className="circle-card p-6 sm:p-7">
            <div className="mb-6">
              <span className="text-xs font-bold text-[#5E7594] uppercase tracking-wider block mb-1">Schedule &amp; Milestones</span>
              <h3 className="text-xl font-extrabold text-[#0E2342] tracking-tight m-0">Stages &amp; Timelines</h3>
            </div>

            <div className="custom-timeline">
              {(stages.length > 0 ? stages : [
                {
                  title: "Online Qualifier & Concept Submission",
                  date: "Stage 1 • Week 1",
                  description: "Submit project abstract, architecture diagram, and initial squad composition for judge review."
                },
                {
                  title: "Sprint Build & Mentorship Checkpoint",
                  date: "Stage 2 • Week 2-3",
                  description: "Develop the prototype codebase, push Git commits, and schedule review office hours with assigned mentors."
                },
                {
                  title: "Final Showcase & Winner Announcements",
                  date: "Stage 3 • Final Day",
                  description: "Submit public video demo, deployment link, and present live to jury panel for prize awards."
                }
              ]).map((stage, index) => (
                <div key={index} className="timeline-item">
                  <div className="timeline-dot">
                    {index + 1}
                  </div>
                  <div className="timeline-card">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F6FED] uppercase tracking-wider mb-1.5">
                      <Clock size={13} />
                      <span>{stage.date}</span>
                    </div>
                    <h4 className="text-base font-extrabold text-[#0E2342] mb-1.5 leading-snug">
                      {stage.title}
                    </h4>
                    <p className="text-xs text-[#5E7594] m-0 leading-relaxed">
                      {stage.description || stage.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">

          <div className="circle-card p-6">
            <h4 className="text-xs font-bold text-[#5E7594] uppercase tracking-wider mb-4 pb-2 border-b border-[#D4E1F1]">
              Sprint Specifications
            </h4>
            <div className="flex flex-col gap-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5E7594] flex items-center gap-1.5"><Calendar size={13} /> Dates:</span>
                <span className="font-bold text-[#0E2342]">{formatDisplayDate(hackathon.startDate, hackathon.endDate)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5E7594] flex items-center gap-1.5"><MapPin size={13} /> Mode:</span>
                <span className="font-bold text-[#0E2342]">{hackathon.mode || "Online / Virtual"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5E7594] flex items-center gap-1.5"><Users size={13} /> Squad Size:</span>
                <span className="font-bold text-[#0E2342]">{hackathon.teamSize || "1-4 Members"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5E7594] flex items-center gap-1.5"><Trophy size={13} className="text-[#2F6FED]" /> Grand Prize:</span>
                <span className="font-extrabold text-[#0E2342]">{hackathon.prize || "$10,000 USD"}</span>
              </div>
            </div>
          </div>

          <div className="circle-card p-6">
            <h4 className="text-xs font-bold text-[#5E7594] uppercase tracking-wider mb-4 pb-2 border-b border-[#D4E1F1]">
              Event Organizers
            </h4>
            <div className="flex flex-col gap-3.5">
              {(organizers.length > 0 ? organizers : [
                { name: "HackVerse Engineering Council", role: "Organizer & Review Board", email: "support@hackverse.io" },
                { name: "HackVerse Innovation Lab", role: "Host Partner", email: "hackathons@hackverse.io" }
              ]).map((org, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0E2342] to-[#2F6FED] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    {org.name?.charAt(0) || "O"}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#0E2342] truncate">{org.name}</div>
                    <div className="text-[11px] text-[#5E7594] truncate">{org.role || org.email}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="circle-card p-6">
            <h4 className="text-xs font-bold text-[#2F6FED] uppercase tracking-wider mb-2">Need Guidance?</h4>
            <p className="text-xs text-[#334B6B] leading-relaxed mb-4">
              Have technical questions about requirements, APIs, or team formation? Connect with sprint mentors directly.
            </p>
            <button 
              onClick={() => navigate('/participant/team')}
              className="circle-btn-secondary w-full text-xs py-2.5 justify-center"
            >
              <Users size={14} /> View / Manage Squad
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default HackathonDetails;
