import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Copy, Loader2, ShieldCheck, XCircle, LogIn } from 'lucide-react';
import { api } from '../../services/api';

export default function JudgeInviteAccept() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const initialAction = searchParams.get('action') || '';

  const [loading, setLoading] = useState(true);
  const [inviteInfo, setInviteInfo] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invitation token is missing.');
      setLoading(false);
      return;
    }

    api
      .get(`/auth/judge-invite/info?token=${encodeURIComponent(token)}`)
      .then((res) => {
        setInviteInfo(res.data?.data || null);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Invitation link is invalid or has expired.');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleRespond = async (action) => {
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/auth/judge-invite/respond-token', { token, action });
      setResult(res.data?.data || { status: action === 'accept' ? 'approved' : 'rejected' });
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not process your response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyPassword = () => {
    if (!result?.temporaryPassword) return;
    navigator.clipboard?.writeText(result.temporaryPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(155deg, #E8EEF6 0%, #F2F6FB 55%, #E5EDF7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div className="circle-card max-w-lg w-full p-6 md:p-8 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#0E2342] text-white flex items-center justify-center shadow-md">
          <ShieldCheck size={28} />
        </div>

        <div className="text-xs font-extrabold uppercase tracking-widest text-[#2F6FED]">
          HackVerse Judging Panel
        </div>

        {loading ? (
          <div className="py-8 flex flex-col items-center gap-2 text-[#5E7594]">
            <Loader2 size={28} className="animate-spin text-[#2F6FED]" />
            <span className="text-sm font-semibold">Loading invitation...</span>
          </div>
        ) : error ? (
          <>
            <h1 className="text-xl font-extrabold text-[#0E2342] m-0">Invitation Unavailable</h1>
            <p className="text-sm text-red-600 font-medium m-0">{error}</p>
            <Link to="/login" className="circle-btn-primary mt-2 text-decoration-none">
              Go to Login
            </Link>
          </>
        ) : result?.status === 'approved' ? (
          <>
            <h1 className="text-xl font-extrabold text-[#0E2342] m-0">Invitation Accepted!</h1>
            <p className="text-sm text-[#5E7594] m-0">
              Your judge account is now active. {result.emailSent ? 'We have also emailed these credentials to you.' : 'Use the credentials below to log in:'}
            </p>

            <div className="w-full text-left bg-[#F4F8FD] border border-[#C4D9F2] rounded-2xl p-4 flex flex-col gap-2 text-sm">
              <div>
                <span className="text-[#5E7594] font-semibold">Email: </span>
                <strong className="text-[#0E2342]">{result.email}</strong>
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <span className="text-[#5E7594] font-semibold">Password: </span>
                  <code className="px-2 py-0.5 rounded bg-white border border-[#C4D9F2] text-[#1D4ED8] font-bold">
                    {result.temporaryPassword}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={copyPassword}
                  className="circle-btn-secondary py-1 px-3 text-xs"
                >
                  <Copy size={13} /> {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <Link to="/login" className="circle-btn-primary mt-2 text-decoration-none">
              <LogIn size={16} /> Login to Judge Portal
            </Link>
          </>
        ) : result?.status === 'rejected' ? (
          <>
            <h1 className="text-xl font-extrabold text-[#0E2342] m-0">Invitation Declined</h1>
            <p className="text-sm text-[#5E7594] m-0">
              You have declined the HackVerse judge invitation.
            </p>
            <Link to="/" className="circle-btn-secondary mt-2 text-decoration-none">
              Back to Home
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-xl font-extrabold text-[#0E2342] m-0">
              You&apos;re Invited, {inviteInfo?.fullName}!
            </h1>
            <p className="text-sm text-[#5E7594] m-0">
              You have been invited as a Judge on <strong>HackVerse</strong> ({inviteInfo?.expertise}).
              Accept this invitation to activate your account and receive your login credentials.
            </p>

            {initialAction === 'decline' && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 m-0">
                Click Decline below to confirm declining this invitation, or Accept to join.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRespond('accept')}
                className="circle-btn-primary"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                Accept Invitation
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleRespond('decline')}
                className="circle-btn-secondary"
              >
                <XCircle size={16} />
                Decline
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
