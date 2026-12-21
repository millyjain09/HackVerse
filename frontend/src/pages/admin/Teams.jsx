import { useEffect, useMemo, useState } from 'react';
import SearchBar from '../../components/admin/common/SearchBar';
import Avatar from '../../components/admin/common/Avatar';
import Loader from '../../components/admin/common/Loader';
import EmptyState from '../../components/admin/common/EmptyState';
import Modal from '../../components/admin/common/Modal';
import { getTeams } from '../../services/teamAPI';
import './Teams.css';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState(null);

  useEffect(() => { 
    getTeams().then((data) => {
      const normalized = (data || []).map((t) => {
        const memberDetails = (t.members || []).map((m) =>
          typeof m === 'object' && m !== null
            ? m
            : { _id: m, fullName: String(m) }
        );
        return {
          id: t._id || t.id,
          name: t.name || 'Unnamed Team',
          hackathon: t.hackathonName || 'Hackathon',
          inviteCode: t.inviteCode || '',
          minSize: t.validation?.minSize || t.minSize || 2,
          maxSize: t.validation?.maxSize || t.maxSize || 4,
          leaderId: typeof t.leader === 'object' && t.leader !== null ? (t.leader._id || t.leader.id) : t.leader,
          project: t.project || `Invite: ${t.inviteCode}`,
          submitted: t.status === 'Complete',
          isValid: Boolean(t.validation?.isValid ?? t.isValid),
          validation: t.validation || null,
          members: memberDetails.map((m) => m.fullName || m.name || m.email || 'Member'),
          memberDetails,
          score: t.score ?? null,
        };
      });
      setTeams(normalized); 
      setLoading(false); 
    }); 
  }, []);

  const filtered = useMemo(
    () => teams.filter((t) => {
      const matchName = (t.name || '').toLowerCase().includes(search.toLowerCase());
      const matchProj = (t.project || '').toLowerCase().includes(search.toLowerCase());
      const matchHk = (t.hackathon || '').toLowerCase().includes(search.toLowerCase());
      return matchName || matchProj || matchHk;
    }),
    [teams, search]
  );

  if (loading) return <Loader fullHeight label="Loading teams..." />;

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Teams</h1>
          <p className="page-subtitle mb-0">{teams.length} teams formed across active hackathons. Click any team to view all member details.</p>
        </div>
      </div>

      <div className="section-card mb-3" style={{ maxWidth: 340 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search teams, hackathons, or codes..." />
      </div>

      {!filtered.length ? (
        <div className="section-card"><EmptyState title="No teams found" /></div>
      ) : (
        <div className="row g-3">
          {filtered.map((t) => (
            <div key={t.id} className="col-12 col-sm-6 col-lg-4">
              <div
                className="dd-team-card"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedTeam(t)}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{t.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{t.hackathon}</div>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: '4px 9px', borderRadius: 999,
                    background: t.isValid ? 'var(--green-tint)' : 'var(--orange-tint)',
                    color: t.isValid ? 'var(--green)' : 'var(--orange)',
                  }}>
                    {t.isValid ? 'Valid Team' : 'Invalid / Forming'}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{t.project}</div>
                <div className="dd-team-avatars">
                  {t.members.map((m, idx) => <Avatar key={idx} name={m} size={30} />)}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {t.members.length} / {t.minSize}–{t.maxSize} members
                  {t.score != null && <span style={{ float: 'right', fontWeight: 700, color: 'var(--sidebar-active)' }}>{t.score}/100</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedTeam)}
        onClose={() => setSelectedTeam(null)}
        title={selectedTeam ? `${selectedTeam.name} — Member Details` : 'Team Details'}
        footer={
          <button className="btn-outline-soft" onClick={() => setSelectedTeam(null)}>Close</button>
        }
      >
        {selectedTeam && (
          <div className="d-flex flex-column gap-3" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
            <div className="p-3 rounded-3 bg-light border d-flex flex-wrap justify-content-between gap-2">
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Hackathon</div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedTeam.hackathon}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Invite Code</div>
                <div style={{ fontWeight: 700, fontSize: 14, fontFamily: 'monospace' }}>{selectedTeam.inviteCode || '--'}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Squad Size</div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedTeam.memberDetails.length} / {selectedTeam.minSize}–{selectedTeam.maxSize}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Team Validity</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: selectedTeam.isValid ? 'var(--green)' : 'var(--orange)' }}>
                  {selectedTeam.isValid ? 'Valid' : 'Invalid'}
                </div>
              </div>
            </div>

            {!selectedTeam.isValid && selectedTeam.validation?.reasons?.length > 0 && (
              <div className="p-2 rounded-3 bg-warning-subtle border border-warning text-warning-emphasis" style={{ fontSize: 12.5 }}>
                {selectedTeam.validation.reasons.join(' ')}
              </div>
            )}

            <div className="d-flex flex-column gap-2">
              {selectedTeam.memberDetails.length === 0 ? (
                <p className="text-muted mb-0" style={{ fontSize: 13 }}>No member records found.</p>
              ) : (
                selectedTeam.memberDetails.map((m, idx) => {
                  const memberId = m._id || m.id;
                  const isLeader = selectedTeam.leaderId && memberId && String(selectedTeam.leaderId) === String(memberId);
                  return (
                    <div key={memberId || idx} className="p-3 rounded-3 border bg-white">
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <Avatar name={m.fullName || m.name || m.email || 'Member'} size={36} />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>
                              {m.fullName || m.name || 'Unnamed Member'}
                              {isLeader && (
                                <span className="ms-2 badge bg-primary" style={{ fontSize: 10 }}>Leader</span>
                              )}
                            </div>
                            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{m.email || 'No email'}</div>
                          </div>
                        </div>
                        <div className="d-flex gap-1 align-items-center">
                          <span className={`badge ${m.isVerified ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'}`} style={{ fontSize: 11 }}>
                            {m.isVerified ? 'Verified' : 'Unverified'}
                          </span>
                          {m.status && (
                            <span className="badge bg-light text-dark border" style={{ fontSize: 11 }}>{m.status}</span>
                          )}
                        </div>
                      </div>

                      <div className="row g-2" style={{ fontSize: 12.5 }}>
                        <div className="col-6"><strong>College:</strong> {m.college || '--'}</div>
                        <div className="col-6"><strong>Course:</strong> {m.course || '--'}</div>
                        <div className="col-6"><strong>Location:</strong> {m.location || '--'}</div>
                        <div className="col-6"><strong>Role:</strong> {m.participationType || (isLeader ? 'LEADER' : 'MEMBER')}</div>
                        {Array.isArray(m.skills) && m.skills.length > 0 && (
                          <div className="col-12">
                            <strong>Skills:</strong>{' '}
                            {m.skills.map((s, si) => (
                              <span key={si} className="badge bg-light text-dark border me-1">{s}</span>
                            ))}
                          </div>
                        )}
                        {(m.github || m.portfolio) && (
                          <div className="col-12 d-flex gap-3 mt-1">
                            {m.github && <a href={m.github.startsWith('http') ? m.github : `https://${m.github}`} target="_blank" rel="noreferrer">GitHub</a>}
                            {m.portfolio && <a href={m.portfolio.startsWith('http') ? m.portfolio : `https://${m.portfolio}`} target="_blank" rel="noreferrer">Portfolio</a>}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
