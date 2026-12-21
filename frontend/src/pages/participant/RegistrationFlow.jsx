import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Users, Search, ArrowRight, ArrowLeft, CheckCircle, Loader2, Mail, RotateCw, Clock } from 'lucide-react';
import { api } from '../../services/api';

const OTP_VALIDITY_SECONDS = 60;
const RESEND_COOLDOWN_SECONDS = 15;

const RegistrationFlow = () => {
  const navigate = useNavigate();
  const { id: hackathonId } = useParams();
  const location = useLocation();

  const [hackathonInfo, setHackathonInfo] = useState({
    name: location.state?.hackathonName || 'Hackathon Registration',
    teamSize: location.state?.teamSize || '',
  });

  useEffect(() => {
    if (!hackathonId) return;
    api.get(`/hackathons/${hackathonId}`)
      .then((res) => {
        if (res.data) {
          setHackathonInfo({
            name: res.data.name || location.state?.hackathonName || 'Hackathon Registration',
            teamSize: res.data.teamSize || '',
          });
        }
      })
      .catch(() => {});
  }, [hackathonId, location.state?.hackathonName]);

  const getLoggedInUser = () => {
    let id = localStorage.getItem('userId');
    if (id) return id;

    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const userObj = JSON.parse(userStr);
        id = userObj._id || userObj.id;
        if (id) return id;
      } catch {
        console.error('Could not parse user object from localStorage');
      }
    }

    if (localStorage.getItem('token')) {
      return 'authenticated-user';
    }
    return null;
  };

  const loggedInUserId = getLoggedInUser();

  const [step, setStep] = useState(1);
  const [registrationType, setRegistrationType] = useState(null); // 'create' | 'join'
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    college: '',
    course: '',
    location: '',
    teamName: '',
    inviteCode: '',
    skills: '',
    otp: '',
  });

  const [copied, setCopied] = useState(false);
  const [generatedCode] = useState(() => 'CW' + Math.floor(1000 + Math.random() * 9000));

  useEffect(() => {
    if (step !== 4) return;
    if (otpSecondsLeft <= 0 && resendCooldown <= 0) return;

    const timer = setInterval(() => {
      setOtpSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [step, otpSecondsLeft, resendCooldown]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'otp') {
      setFormData({ ...formData, otp: value.replace(/\D/g, '').slice(0, 6) });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const validateStep2 = () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.college.trim() || !formData.course.trim() || !formData.location.trim()) {
      setErrorMessage('Please fill all required fields.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return false;
    }
    setErrorMessage('');
    return true;
  };

  const validateStep3 = () => {
    if (registrationType === 'create' && !formData.teamName.trim()) {
      setErrorMessage('Please enter a team name.');
      return false;
    }
    if (registrationType === 'join' && !formData.inviteCode.trim()) {
      setErrorMessage('Please enter a valid team invite code.');
      return false;
    }
    setErrorMessage('');
    return true;
  };

  const dispatchOtp = async ({ isResend = false } = {}) => {
    if (!isResend && !validateStep3()) return;

    if (isResend) {
      setIsResending(true);
    } else {
      setIsLoading(true);
    }
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const normalizedEmail = formData.email.trim().toLowerCase();
      await api.post(
        '/send-otp',
        {
          email: normalizedEmail,
          hackathonId,
        },
        { timeout: 30000 }
      );

      setFormData((prev) => ({ ...prev, email: normalizedEmail, otp: '' }));
      setOtpSecondsLeft(OTP_VALIDITY_SECONDS);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setSuccessMessage(
        isResend
          ? 'A new 6-digit verification code has been sent to your email (valid for 1 minute).'
          : 'Verification code sent to your email! It is valid for 1 minute.'
      );
      setStep(4);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Failed to send OTP email. Please try again.'
      );
    } finally {
      setIsLoading(false);
      setIsResending(false);
    }
  };

  const handleComplete = async () => {
    if (otpSecondsLeft <= 0) {
      setErrorMessage('Verification code has expired (valid for 1 minute). Please click Resend OTP.');
      return;
    }

    const cleanOtp = formData.otp.trim();
    if (!cleanOtp || cleanOtp.length < 6) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const payload = {
        userId: loggedInUserId || 'unknown-user',
        hackathonId,
        hackathonName: hackathonInfo.name,
        registrationType,
        otp: cleanOtp,
        personalDetails: {
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          college: formData.college.trim(),
          course: formData.course.trim(),
          location: formData.location.trim(),
        },
        teamDetails: {
          teamName: formData.teamName.trim(),
          inviteCode: registrationType === 'create' ? generatedCode : formData.inviteCode.trim().toUpperCase(),
          skills: formData.skills,
        },
      };

      await api.post('/register', payload);
      navigate('/participant/team');
    } catch (error) {
      console.error('Registration failed:', error);
      setErrorMessage(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Invalid or expired OTP. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-2xl mx-auto w-full flex flex-col gap-6 py-4">

      <div className="circle-card flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registration Wizard</span>
          <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">{hackathonInfo.name}</h2>
          {hackathonInfo.teamSize && (
            <span className="text-xs font-semibold text-[#2F6FED]">
              Team Size: {hackathonInfo.teamSize} (All members must be email verified)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step === s
                  ? 'bg-[#0E2342] text-white shadow-md'
                  : (step > s ? 'bg-emerald-100 text-emerald-700 font-extrabold' : 'bg-[#EDF3FB] text-[#5E7594]')
              }`}>
                {step > s ? '✓' : s}
              </span>
              {s < 4 && <div className={`w-4 h-0.5 ${step > s ? 'bg-emerald-300' : 'bg-slate-200'}`}></div>}
            </div>
          ))}
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-2xl bg-red-50 text-red-700 text-xs font-bold border border-red-100">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-100">
          {successMessage}
        </div>
      )}

      {step === 1 && (
        <div className="circle-card flex flex-col gap-4">
          <h3 className="text-base font-extrabold text-slate-900">Step 1: Choose Team Registration Mode</h3>
          <p className="text-xs text-slate-500 mb-2">
            Team participation is required. A team is valid only when all members are verified and the team size meets the hackathon requirement.
          </p>

          <div className="grid grid-cols-1 gap-3">
            {[
              { type: 'create', title: 'Create a New Squad', desc: 'Form a team, generate an invite code, and invite verified peers', icon: Users },
              { type: 'join', title: 'Join an Existing Squad', desc: 'Use an invite code shared by your team leader', icon: Search },
            ].map((item) => (
              <div
                key={item.type}
                onClick={() => {
                  setRegistrationType(item.type);
                  setErrorMessage('');
                  setStep(2);
                }}
                className={`p-4 rounded-2xl border transition cursor-pointer flex items-center gap-4 ${
                  registrationType === item.type ? 'border-[#2F6FED] bg-[#E8F1FD]' : 'border-[#D4E1F1] bg-white/80 hover:border-[#9BBEE8]'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#0E2342] shrink-0">
                  <item.icon size={20} />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{item.title}</div>
                  <div className="text-xs text-slate-400">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="circle-card flex flex-col gap-4">
          <h3 className="text-base font-extrabold text-slate-900">Step 2: Participant Profile</h3>
          <p className="text-xs text-slate-500 mb-2">Enter your details for OTP email verification.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="circle-input" placeholder="e.g. Aarav Sharma" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className="circle-input" placeholder="name@domain.com" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">University / Organization</label>
              <input type="text" name="college" value={formData.college} onChange={handleChange} className="circle-input" placeholder="e.g. Stanford University" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Degree / Course</label>
              <input type="text" name="course" value={formData.course} onChange={handleChange} className="circle-input" placeholder="e.g. Computer Science B.S." />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 block mb-1">Location / Timezone</label>
              <input type="text" name="location" value={formData.location} onChange={handleChange} className="circle-input" placeholder="e.g. Delhi, India" />
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-2">
            <button type="button" onClick={() => setStep(1)} className="circle-btn-soft">
              <ArrowLeft size={14} /> Back
            </button>
            <button type="button" onClick={() => { if (validateStep2()) setStep(3); }} className="circle-btn-primary">
              Continue <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="circle-card flex flex-col gap-4">
          <h3 className="text-base font-extrabold text-slate-900">Step 3: Team Configuration &amp; Skills</h3>

          {registrationType === 'create' && (
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Team Name</label>
                <input type="text" name="teamName" value={formData.teamName} onChange={handleChange} className="circle-input" placeholder="e.g. CyberSentinel" />
              </div>

              <div className="p-3.5 rounded-2xl bg-[#E8F1FD] border border-[#C4D9F2] flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#0E2342] block">Generated Invite Code</span>
                  <span className="text-xs font-mono font-extrabold text-[#1D4ED8]">{generatedCode}</span>
                </div>
                <button type="button" onClick={handleCopy} className="circle-btn-soft text-xs">
                  {copied ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
            </div>
          )}

          {registrationType === 'join' && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Team Invite Code</label>
              <input type="text" name="inviteCode" value={formData.inviteCode} onChange={handleChange} className="circle-input font-mono uppercase" placeholder="e.g. CW7721" />
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Primary Technical Skills</label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange} className="circle-input" placeholder="e.g. React, Python, FastAPI, UI/UX" />
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-2">
            <button type="button" onClick={() => setStep(2)} className="circle-btn-soft">
              <ArrowLeft size={14} /> Back
            </button>
            <button type="button" onClick={() => dispatchOtp({ isResend: false })} disabled={isLoading} className="circle-btn-primary">
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
              Send Verification OTP
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="circle-card flex flex-col gap-4 text-center py-6">
          <div className="w-12 h-12 rounded-2xl bg-[#E6F0FD] text-[#0E2342] flex items-center justify-center mx-auto shadow-sm">
            <Mail size={24} />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Verify Your Email</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Enter the 6-digit confirmation code sent to <strong>{formData.email}</strong>.
            </p>
          </div>

          <div className="flex justify-center">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              otpSecondsLeft > 0
                ? 'bg-[#E8F1FD] text-[#1D4ED8] border-[#C4D9F2]'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}>
              <Clock size={13} />
              {otpSecondsLeft > 0
                ? `OTP valid for ${formatCountdown(otpSecondsLeft)}`
                : 'OTP expired (1 minute limit reached)'}
            </span>
          </div>

          <div className="max-w-xs mx-auto w-full my-1">
            <input
              type="text"
              name="otp"
              maxLength={6}
              value={formData.otp}
              onChange={handleChange}
              placeholder="••••••"
              className="circle-input text-center text-2xl font-mono tracking-widest font-extrabold"
            />
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => dispatchOtp({ isResend: true })}
              disabled={isResending || isLoading || (resendCooldown > 0 && otpSecondsLeft > 0)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6FED] hover:text-[#0E2342] disabled:text-slate-400 bg-transparent border-none cursor-pointer disabled:cursor-not-allowed transition"
            >
              {isResending ? <Loader2 size={13} className="animate-spin" /> : <RotateCw size={13} />}
              {resendCooldown > 0 && otpSecondsLeft > 0
                ? `Resend OTP in ${resendCooldown}s`
                : 'Resend OTP'}
            </button>
          </div>

          <div className="flex justify-center gap-3 mt-2">
            <button type="button" onClick={() => setStep(3)} className="circle-btn-soft">
              Back
            </button>
            <button
              type="button"
              onClick={handleComplete}
              disabled={isLoading || otpSecondsLeft <= 0}
              className="circle-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
              Complete Registration
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default RegistrationFlow;
