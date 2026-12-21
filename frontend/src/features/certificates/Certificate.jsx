import { forwardRef, useRef, useState, useMemo, useEffect } from 'react';
import { Download, Award, CheckCircle2, Clock, Loader2, Lock } from 'lucide-react';
import { useSelector } from 'react-redux';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { api } from '../../services/api';

/** Single certificate layout. Forwarded a ref so it can be captured to PDF. */
const CertificateCard = forwardRef(function CertificateCard(
  { participantName, hackathonName, date, location, certificateId },
  ref
) {
  return (
    <div
      ref={ref}
      className="position-relative w-100 d-flex"
      style={{
        maxWidth: '920px',
        minHeight: '460px',
        background: 'linear-gradient(135deg, #FFFFFF 0%, #FBF9F2 55%, #F5F7FC 100%)',
        border: '10px solid #0E2342',
        boxShadow: '0 24px 50px -12px rgba(14, 35, 66, 0.22)',
        padding: '14px',
      }}
    >
      {/* Inner Gold Ornamental Frame */}
      <div
        className="position-relative w-100 d-flex flex-column justify-content-between"
        style={{
          border: '2px solid #C9A227',
          padding: 'clamp(20px, 3vw, 36px)',
          backgroundImage: 'radial-gradient(rgba(14, 35, 66, 0.04) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          gap: '16px',
        }}
      >
        {/* Decorative Corner Accents */}
        <div style={{ position: 'absolute', top: 8, left: 8, width: 22, height: 22, borderTop: '3px solid #0E2342', borderLeft: '3px solid #0E2342' }} />
        <div style={{ position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderTop: '3px solid #0E2342', borderRight: '3px solid #0E2342' }} />
        <div style={{ position: 'absolute', bottom: 8, left: 8, width: 22, height: 22, borderBottom: '3px solid #0E2342', borderLeft: '3px solid #0E2342' }} />
        <div style={{ position: 'absolute', bottom: 8, right: 8, width: 22, height: 22, borderBottom: '3px solid #0E2342', borderRight: '3px solid #0E2342' }} />

        {/* Top Header */}
        <div className="d-flex justify-content-between align-items-center w-100">
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-3"
              style={{ width: 40, height: 40, background: '#0E2342', color: '#FDE047' }}
            >
              <Award size={22} />
            </div>
            <div>
              <div className="fw-bold lh-1" style={{ color: '#0E2342', fontSize: 18, letterSpacing: '0.12em' }}>
                HACK<span style={{ color: '#2F6FED' }}>VERSE</span>
              </div>
            </div>
          </div>

          <div className="text-end">
            <span
              className="px-3 py-1 rounded-pill"
              style={{
                background: 'rgba(201, 162, 39, 0.14)',
                border: '1px solid rgba(201, 162, 39, 0.45)',
                color: '#8A690E',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              Verified Credential
            </span>
          </div>
        </div>

        {/* Center Certificate Title & Recipient */}
        <div className="text-center my-auto py-2">
          <div
            className="text-uppercase fw-bold mb-1"
            style={{ color: '#0E2342', fontSize: 'clamp(22px, 3.2vw, 38px)', letterSpacing: '0.16em', fontFamily: 'Georgia, serif' }}
          >
            Certificate of Recognition
          </div>
          <div className="mx-auto mb-3" style={{ width: 120, height: 3, background: 'linear-gradient(90deg, transparent, #C9A227, transparent)' }} />

          <p className="text-uppercase fw-semibold mb-2" style={{ fontSize: 11, letterSpacing: '0.24em', color: '#64748B' }}>
            This is proudly presented to
          </p>

          <div
            className="fw-bold mb-2 px-3"
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontStyle: 'italic',
              fontSize: 'clamp(28px, 4vw, 48px)',
              color: '#0E2342',
              lineHeight: 1.15,
            }}
          >
            {participantName}
          </div>
          <div className="mx-auto mb-3" style={{ width: '55%', height: 1, background: 'rgba(14, 35, 66, 0.2)' }} />

          <p className="mx-auto mb-0" style={{ fontSize: 13.5, color: '#334155', maxWidth: 580, lineHeight: 1.65 }}>
            For active participation, technical excellence, and innovation demonstrated in{' '}
            <strong style={{ color: '#0E2342' }}>{hackathonName}</strong>, held on{' '}
            <strong style={{ color: '#0E2342' }}>{date}</strong> ({location}).
          </p>
        </div>

        {/* Bottom Signatures & Gold Seal */}
        <div className="d-flex flex-wrap justify-content-between align-items-end w-100 pt-2 gap-3">
          <div className="text-center" style={{ minWidth: 120 }}>
            <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 15, color: '#0E2342', marginBottom: 2 }}>
              Portal Admin
            </div>
            <div className="border-top border-secondary pt-1" style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.12em', color: '#64748B', textTransform: 'uppercase' }}>
              Hackathon Director
            </div>
          </div>

          {/* Gold Seal */}
          <div className="d-flex flex-column align-items-center">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
              style={{
                width: 68,
                height: 68,
                background: 'linear-gradient(135deg, #FDE047 0%, #C9A227 60%, #92710C 100%)',
                border: '3px solid #FFFBEB',
              }}
            >
              <div
                className="rounded-circle d-flex flex-column align-items-center justify-content-center"
                style={{
                  width: 56,
                  height: 56,
                  border: '1.5px dashed rgba(255,255,255,0.85)',
                  color: '#FFFFFF',
                }}
              >
                <Award size={20} />
                <span style={{ fontSize: 6.5, fontWeight: 800, letterSpacing: '0.1em' }}>OFFICIAL</span>
              </div>
            </div>
            {certificateId && (
              <span style={{ fontSize: 8.5, color: '#64748B', marginTop: 4, fontFamily: 'monospace' }}>
                ID: {certificateId}
              </span>
            )}
          </div>

          <div className="text-center" style={{ minWidth: 120 }}>
            <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 15, color: '#0E2342', marginBottom: 2 }}>
              HackVerse
            </div>
            <div className="border-top border-secondary pt-1" style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.12em', color: '#64748B', textTransform: 'uppercase' }}>
              Program Lead
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

/** Turns a DOM node into a downloaded landscape A4 PDF. */
async function downloadNodeAsPdf(node, filename) {
  const canvas = await html2canvas(node, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('l', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(filename);
}

const Certificate = () => {
  const authUser = useSelector((state) => state.auth.user);
  const participantName = authUser?.fullName || 'Participant';

  const certRefs = useRef({});
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [hackathonsList, setHackathonsList] = useState([]);
  const [isPresent, setIsPresent] = useState(Boolean(authUser?.isPresent));
  const [hackathonAttendance, setHackathonAttendance] = useState(authUser?.hackathonAttendance || {});
  const [loading, setLoading] = useState(true);

  const isPresentForHackathon = (hackathonId) => {
    if (hackathonAttendance && Object.prototype.hasOwnProperty.call(hackathonAttendance, String(hackathonId))) {
      return Boolean(hackathonAttendance[String(hackathonId)]);
    }
    return Boolean(isPresent);
  };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [hkRes, meRes] = await Promise.all([
          api.get('/hackathons'),
          api.get('/auth/me').catch(() => null),
        ]);

        if (meRes?.data) {
          const userData = meRes.data.data || meRes.data.user || meRes.data;
          setIsPresent(Boolean(userData?.isPresent));
          setHackathonAttendance(userData?.hackathonAttendance || {});
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const raw = hkRes.data || [];
        const formatted = raw.map(h => {
          const end = h.endDate ? new Date(h.endDate) : null;
          if (end) end.setHours(23, 59, 59, 999);
          const isDone = (h.status || '').toLowerCase() === 'completed' || (end && end < today);
          return {
            id: h._id || h.id,
            name: h.name,
            date: h.endDate || '2026',
            location: h.location || 'Global Virtual',
            status: isDone ? 'completed' : 'upcoming',
          };
        });
        setHackathonsList(formatted);
      } catch (err) {
        console.error('Error fetching hackathons for certificates:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const completed = useMemo(() => hackathonsList.filter((h) => h.status === 'completed'), [hackathonsList]);
  const pending = useMemo(() => hackathonsList.filter((h) => h.status !== 'completed'), [hackathonsList]);

  const handleDownloadSingle = async (hackathon) => {
    if (!isPresentForHackathon(hackathon.id)) return;
    const node = certRefs.current[hackathon.id];
    if (!node) return;
    setDownloadingId(hackathon.id);
    try {
      const filename = `Certificate_${hackathon.name.replace(/\s+/g, '_')}_${participantName.replace(/\s+/g, '_')}.pdf`;
      await downloadNodeAsPdf(node, filename);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAll = async () => {
    const eligible = completed.filter((h) => isPresentForHackathon(h.id));
    if (!eligible.length) return;
    setDownloadingAll(true);
    try {
      for (const h of eligible) {
        const node = certRefs.current[h.id];
        if (node) {
          const filename = `Certificate_${h.name.replace(/\s+/g, '_')}_${participantName.replace(/\s+/g, '_')}.pdf`;
          await downloadNodeAsPdf(node, filename);
        }
      }
    } finally {
      setDownloadingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Loader2 className="spinner-border text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="container py-3" style={{ maxWidth: '1100px' }}>
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold d-flex align-items-center gap-2 mb-1" style={{ color: '#0E2342' }}>
            Certificates of Recognition <Award style={{ color: '#2F6FED' }} size={26} />
          </h1>
          <p className="text-muted small mb-0">Official verified credentials issued for completed hackathons.</p>
        </div>

        {completed.filter((h) => isPresentForHackathon(h.id)).length > 1 && (
          <button 
            onClick={handleDownloadAll} 
            disabled={downloadingAll}
            className="circle-btn-primary d-flex align-items-center gap-2 py-2 px-4 shadow-sm"
            style={{ fontSize: '13px' }}
          >
            {downloadingAll ? <Loader2 size={16} className="spinner-border spinner-border-sm" /> : <Download size={16} />}
            Download All ({completed.filter((h) => isPresentForHackathon(h.id)).length})
          </button>
        )}
      </div>

      {completed.some((h) => !isPresentForHackathon(h.id)) && (
        <div className="circle-card p-4 mb-4 d-flex align-items-center gap-3" style={{ background: '#FEF6E7', border: '1px solid #FCD34D', borderRadius: '18px' }}>
          <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 42, height: 42, background: '#FEF3C7', color: '#B45309' }}>
            <Lock size={20} />
          </div>
          <div>
            <h4 className="h6 fw-bold mb-1" style={{ color: '#92400E' }}>Attendance Verification Required</h4>
            <p className="small mb-0" style={{ color: '#B45309' }}>
              Certificates unlock per hackathon once an administrator marks you as <strong>Present</strong> for that specific hackathon.
            </p>
          </div>
        </div>
      )}

      {completed.length === 0 ? (
        <div className="circle-card p-5 text-center mb-4">
          <Award size={48} style={{ color: '#2F6FED' }} className="mb-3" />
          <h3 className="h5 fw-bold mb-2 text-dark">No Certificates Available Yet</h3>
          <p className="text-muted small mb-0">Certificates are automatically issued upon the completion of a hackathon.</p>
        </div>
      ) : (
        <div className="row g-4 mb-5">
          {/* Certificate Selector & Download List */}
          <div className="col-12 col-lg-4">
            <div className="circle-card p-3 d-flex flex-column gap-2">
              <span className="text-muted text-uppercase fw-bold px-2 mb-1" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>Eligible Certificates</span>
              {completed.map((h) => {
                const isSelected = (activeId || completed[0].id) === h.id;
                const isDownloading = downloadingId === h.id;
                const presentHere = isPresentForHackathon(h.id);

                return (
                  <div
                    key={h.id}
                    onClick={() => setActiveId(h.id)}
                    className="p-3 rounded-4 d-flex justify-content-between align-items-center transition-all"
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? '#E6F0FD' : 'rgba(255,255,255,0.75)',
                      border: isSelected ? '1px solid #2F6FED' : '1px solid rgba(196,217,242,0.6)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div>
                      <h4 className="h6 fw-bold mb-1 text-dark">{h.name}</h4>
                      <p className="small text-muted mb-0 d-flex align-items-center gap-1" style={{ fontSize: '11px' }}>
                        <CheckCircle2 size={12} className="text-success" /> Verified Completed
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadSingle(h);
                      }}
                      disabled={isDownloading || !presentHere}
                      title={!presentHere ? 'Admin must mark you as Present for this hackathon to download' : 'Download PDF'}
                      className="circle-btn-secondary d-flex align-items-center gap-1 py-1 px-3"
                      style={{ fontSize: '12px', opacity: presentHere ? 1 : 0.55, cursor: presentHere ? 'pointer' : 'not-allowed' }}
                    >
                      {!presentHere ? <Lock size={12} /> : isDownloading ? <Loader2 size={12} className="spinner-border spinner-border-sm" /> : <Download size={12} />}
                      {presentHere ? 'PDF' : 'Locked'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Certificate Preview Canvas */}
          <div className="col-12 col-lg-8">
            {completed.map((h) => {
              const isActive = (activeId || completed[0].id) === h.id;
              return (
                <div key={h.id} style={{ display: isActive ? 'block' : 'none' }}>
                  <div className="overflow-x-auto pb-3">
                    <CertificateCard
                      ref={(el) => (certRefs.current[h.id] = el)}
                      participantName={participantName}
                      hackathonName={h.name}
                      date={h.date}
                      location={h.location}
                      certificateId={`CW-${String(h.id).slice(-6).toUpperCase()}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pending / Upcoming Hackathons */}
      {pending.length > 0 && (
        <div>
          <h3 className="h6 fw-bold text-muted text-uppercase mb-3" style={{ fontSize: '12px', letterSpacing: '0.05em' }}>Upcoming & In-Progress Events</h3>
          <div className="row row-cols-1 row-cols-md-3 g-3">
            {pending.map((h) => (
              <div key={h.id} className="col">
                <div className="circle-card p-3" style={{ background: '#F7F8FA', borderRadius: '20px', border: '1px solid #E2E8F0' }}>
                  <h4 className="h6 fw-bold mb-1 text-dark">{h.name}</h4>
                  <p className="small text-muted mb-0 d-flex align-items-center gap-1" style={{ fontSize: '11px' }}>
                    <Clock size={12} /> Certificate unlocks after event completion
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default Certificate;
