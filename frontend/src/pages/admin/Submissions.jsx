import { useEffect, useMemo, useState } from 'react';
import { MdArrowBack, MdEdit, MdFolder, MdOutlineOpenInNew } from 'react-icons/md';
import SearchBar from '../../components/admin/common/SearchBar';
import Loader from '../../components/admin/common/Loader';
import EmptyState from '../../components/admin/common/EmptyState';
import StatusBadge from '../../components/admin/common/StatusBadge';
import Modal from '../../components/admin/common/Modal';
import { getSubmissions, scoreSubmission } from '../../services/submissionAPI';
import { SUBMISSION_STATUS } from '../../constants/admin/statusColors';
import { formatDate } from '../../utils/admin/formatDate';
import '../../components/admin/tables/HackathonTable.css';

const STATUS_FILTERS = ['All', 'Submitted', 'Pending', 'Under Review', 'Shortlisted', 'Rejected'];

const formatUrl = (url) => {
  if (!url || url === '--') return null;
  return url.startsWith('http') ? url : `https://${url}`;
};

export default function Submissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedHackathon, setSelectedHackathon] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [editingScoreFor, setEditingScoreFor] = useState(null);
  const [scoreForm, setScoreForm] = useState({ innovation: 0, uiUx: 0, techStack: 0, feasibility: 0, feedback: '' });
  const [savingScore, setSavingScore] = useState(false);

  const openScoreEditor = (sub) => {
    setEditingScoreFor(sub);
    setScoreForm({
      innovation: Number(sub.scores?.innovation ?? 0),
      uiUx: Number(sub.scores?.uiUx ?? 0),
      techStack: Number(sub.scores?.techStack ?? 0),
      feasibility: Number(sub.scores?.feasibility ?? 0),
      feedback: sub.feedback || '',
    });
  };

  const handleSaveScore = async (e) => {
    e.preventDefault();
    if (!editingScoreFor) return;
    setSavingScore(true);
    try {
      const clamp = (v) => Math.min(25, Math.max(0, Number(v) || 0));
      const scores = {
        innovation: clamp(scoreForm.innovation),
        uiUx: clamp(scoreForm.uiUx),
        techStack: clamp(scoreForm.techStack),
        feasibility: clamp(scoreForm.feasibility),
      };
      scores.totalScore = scores.innovation + scores.uiUx + scores.techStack + scores.feasibility;

      const res = await scoreSubmission(editingScoreFor._id || editingScoreFor.id, {
        scores,
        feedback: scoreForm.feedback,
      });
      const updated = res?.submission || res;

      setSubmissions((prev) =>
        prev.map((item) =>
          (item._id || item.id) === (editingScoreFor._id || editingScoreFor.id)
            ? {
                ...item,
                scores: updated?.scores || scores,
                feedback: updated?.feedback ?? scoreForm.feedback,
                status: updated?.status || 'Under Review',
              }
            : item
        )
      );
      if (selectedProject && (selectedProject._id || selectedProject.id) === (editingScoreFor._id || editingScoreFor.id)) {
        setSelectedProject((prev) => ({
          ...prev,
          scores: updated?.scores || scores,
          feedback: updated?.feedback ?? scoreForm.feedback,
          status: updated?.status || 'Under Review',
        }));
      }
      setEditingScoreFor(null);
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to update score');
    } finally {
      setSavingScore(false);
    }
  };

  useEffect(() => {
    getSubmissions().then((data) => {
      setSubmissions(data || []);
      setLoading(false);
    });
  }, []);

  // Group submissions by hackathon for the folder view
  const hackathonFolders = useMemo(() => {
    const map = new Map();
    for (const s of submissions) {
      const hkName = s.hackathon || 'General Hackathon';
      if (!map.has(hkName)) {
        map.set(hkName, { name: hkName, items: [] });
      }
      map.get(hkName).items.push(s);
    }
    const list = Array.from(map.values());
    if (!search.trim() || selectedHackathon) return list;
    const q = search.toLowerCase();
    return list.filter((g) => g.name.toLowerCase().includes(q));
  }, [submissions, search, selectedHackathon]);

  const filteredSubmissions = useMemo(() => {
    if (!selectedHackathon) return [];
    return submissions.filter((s) => {
      const matchHackathon = (s.hackathon || 'General Hackathon') === selectedHackathon;
      const matchSearch =
        (s.team || '').toLowerCase().includes(search.toLowerCase()) ||
        (s.project || s.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (s.tagline || '').toLowerCase().includes(search.toLowerCase());
      const matchStatus = status === 'All' || s.status === status;
      return matchHackathon && matchSearch && matchStatus;
    });
  }, [submissions, selectedHackathon, search, status]);

  if (loading) return <Loader fullHeight label="Loading submissions..." />;

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">
            {selectedHackathon ? `${selectedHackathon} — Projects` : 'Submissions by Hackathon'}
          </h1>
          <p className="page-subtitle mb-0">
            {selectedHackathon
              ? `${filteredSubmissions.length} project submission${filteredSubmissions.length !== 1 ? 's' : ''} in this hackathon.`
              : `${submissions.length} projects submitted across ${hackathonFolders.length} hackathon${hackathonFolders.length !== 1 ? 's' : ''}. Click a hackathon folder to view submissions.`}
          </p>
        </div>
        {selectedHackathon && (
          <button
            className="btn-outline-soft d-flex align-items-center gap-2"
            onClick={() => {
              setSelectedHackathon(null);
              setSearch('');
              setStatus('All');
            }}
          >
            <MdArrowBack size={16} /> All Hackathons
          </button>
        )}
      </div>

      <div className="section-card mb-3">
        <div className="d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between">
          <div style={{ maxWidth: 360, width: '100%' }}>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder={selectedHackathon ? 'Search by team, project, or tagline...' : 'Search hackathon folders...'}
            />
          </div>
          {selectedHackathon && (
            <div className="d-flex gap-2 flex-wrap">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  className={`dd-filter-chip${status === s ? ' active' : ''}`}
                  onClick={() => setStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Folder View: One card per Hackathon */}
      {!selectedHackathon ? (
        !hackathonFolders.length ? (
          <div className="section-card"><EmptyState title="No hackathon submissions found" /></div>
        ) : (
          <div className="row g-3">
            {hackathonFolders.map((folder) => {
              const shortlistedCount = folder.items.filter((i) => i.status === 'Shortlisted' || i.status === 'Accepted').length;
              return (
                <div key={folder.name} className="col-12 col-sm-6 col-lg-4">
                  <div
                    className="section-card h-100 d-flex flex-column justify-content-between"
                    style={{ cursor: 'pointer', transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
                    onClick={() => {
                      setSelectedHackathon(folder.name);
                      setSearch('');
                      setStatus('All');
                    }}
                  >
                    <div className="d-flex align-items-start gap-3">
                      <div
                        style={{
                          width: 46, height: 46, borderRadius: 12,
                          background: '#EFF3FF', color: '#2563EB',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}
                      >
                        <MdFolder size={24} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15.5, color: 'var(--text)' }}>{folder.name}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                          {folder.items.length} project submission{folder.items.length !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top" style={{ fontSize: 12 }}>
                      <span className="text-muted">Shortlisted: <strong>{shortlistedCount}</strong></span>
                      <span style={{ color: '#2563EB', fontWeight: 600 }}>Open Folder →</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Submissions inside selected Hackathon */
        !filteredSubmissions.length ? (
          <div className="section-card"><EmptyState title="No submissions found in this hackathon" /></div>
        ) : (
          <div className="row g-3">
            {filteredSubmissions.map((s) => (
              <div key={s.id} className="col-12 col-lg-6">
                <div
                  className="section-card h-100 d-flex flex-column justify-content-between"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedProject(s)}
                >
                  <div>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div>
                        <h5 className="mb-0" style={{ fontWeight: 700, fontSize: 16 }}>{s.title || s.project}</h5>
                        {s.tagline && <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{s.tagline}</div>}
                      </div>
                      <StatusBadge status={s.status} map={SUBMISSION_STATUS} />
                    </div>

                    <div className="d-flex flex-wrap gap-3 mb-2" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      <span><strong>Team:</strong> {s.team}</span>
                      <span><strong>Round:</strong> {s.round || 'Round 1'}</span>
                      <span><strong>Submitted:</strong> {formatDate(s.submittedAt, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>

                    {(s.description || s.problem || s.solution) && (
                      <div className="p-2 rounded-3 bg-light border mb-2" style={{ fontSize: 12.5 }}>
                        {s.description && <div className="mb-1"><strong>Pitch:</strong> {s.description}</div>}
                        {s.problem && <div className="mb-1"><strong>Problem:</strong> {s.problem}</div>}
                        {s.solution && <div><strong>Solution:</strong> {s.solution}</div>}
                      </div>
                    )}

                    {Array.isArray(s.techStack) && s.techStack.length > 0 && (
                      <div className="d-flex flex-wrap gap-1 mb-2">
                        {s.techStack.map((tech, idx) => (
                          <span key={idx} className="badge bg-light text-dark border" style={{ fontSize: 11 }}>{tech}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="d-flex flex-wrap gap-3" style={{ fontSize: 12.5 }}>
                      {formatUrl(s.frontendRepo) && (
                        <a href={formatUrl(s.frontendRepo)} target="_blank" rel="noreferrer" className="d-flex align-items-center gap-1">
                          Frontend Repo <MdOutlineOpenInNew size={13} />
                        </a>
                      )}
                      {formatUrl(s.backendRepo) && (
                        <a href={formatUrl(s.backendRepo)} target="_blank" rel="noreferrer" className="d-flex align-items-center gap-1">
                          Backend Repo <MdOutlineOpenInNew size={13} />
                        </a>
                      )}
                      {formatUrl(s.liveUrl) && (
                        <a href={formatUrl(s.liveUrl)} target="_blank" rel="noreferrer" className="d-flex align-items-center gap-1">
                          Live Demo <MdOutlineOpenInNew size={13} />
                        </a>
                      )}
                      {formatUrl(s.videoUrl) && (
                        <a href={formatUrl(s.videoUrl)} target="_blank" rel="noreferrer" className="d-flex align-items-center gap-1">
                          Pitch Video <MdOutlineOpenInNew size={13} />
                        </a>
                      )}
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <button
                        type="button"
                        className="btn-outline-soft d-flex align-items-center gap-1"
                        style={{ fontSize: 12, padding: '4px 10px' }}
                        onClick={() => openScoreEditor(s)}
                      >
                        <MdEdit size={14} /> {s.scores?.totalScore > 0 ? `Score: ${s.scores.totalScore}/100` : 'Edit Score'}
                      </button>
                      <button
                        type="button"
                        className="btn-outline-soft"
                        style={{ fontSize: 12, padding: '4px 10px' }}
                        onClick={() => setSelectedProject(s)}
                      >
                        Full Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Full Project Details Modal */}
      <Modal
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject ? (selectedProject.title || selectedProject.project) : 'Project Details'}
        footer={<button className="btn-outline-soft" onClick={() => setSelectedProject(null)}>Close</button>}
      >
        {selectedProject && (
          <div className="d-flex flex-column gap-3" style={{ maxHeight: '65vh', overflowY: 'auto', fontSize: 13 }}>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <div className="fw-bold">{selectedProject.hackathon}</div>
                <div className="text-muted">Team: {selectedProject.team} {selectedProject.submitterName ? `• By ${selectedProject.submitterName}` : ''}</div>
              </div>
              <StatusBadge status={selectedProject.status} map={SUBMISSION_STATUS} />
            </div>

            {selectedProject.tagline && (
              <div><strong>Tagline:</strong> {selectedProject.tagline}</div>
            )}
            {selectedProject.description && (
              <div className="p-3 rounded-3 bg-light border">
                <div className="fw-bold mb-1">Pitch / Overview</div>
                <div>{selectedProject.description}</div>
              </div>
            )}
            {selectedProject.problem && (
              <div className="p-3 rounded-3 bg-light border">
                <div className="fw-bold mb-1">Problem Statement</div>
                <div>{selectedProject.problem}</div>
              </div>
            )}
            {selectedProject.solution && (
              <div className="p-3 rounded-3 bg-light border">
                <div className="fw-bold mb-1">Proposed Solution</div>
                <div>{selectedProject.solution}</div>
              </div>
            )}

            {Array.isArray(selectedProject.techStack) && selectedProject.techStack.length > 0 && (
              <div>
                <div className="fw-bold mb-1">Tech Stack</div>
                <div className="d-flex flex-wrap gap-1">
                  {selectedProject.techStack.map((t, i) => (
                    <span key={i} className="badge bg-light text-dark border">{t}</span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="fw-bold mb-1">Project Links</div>
              <div className="d-flex flex-column gap-1">
                <div><strong>Frontend Repo:</strong> {formatUrl(selectedProject.frontendRepo) ? <a href={formatUrl(selectedProject.frontendRepo)} target="_blank" rel="noreferrer">{selectedProject.frontendRepo}</a> : '--'}</div>
                <div><strong>Backend Repo:</strong> {formatUrl(selectedProject.backendRepo) ? <a href={formatUrl(selectedProject.backendRepo)} target="_blank" rel="noreferrer">{selectedProject.backendRepo}</a> : '--'}</div>
                <div><strong>Live URL:</strong> {formatUrl(selectedProject.liveUrl) ? <a href={formatUrl(selectedProject.liveUrl)} target="_blank" rel="noreferrer">{selectedProject.liveUrl}</a> : '--'}</div>
                <div><strong>Pitch / Demo Video:</strong> {formatUrl(selectedProject.videoUrl) ? <a href={formatUrl(selectedProject.videoUrl)} target="_blank" rel="noreferrer">{selectedProject.videoUrl}</a> : '--'}</div>
              </div>
            </div>

            <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <div className="fw-bold mb-1">
                  Evaluation Score: {selectedProject.scores?.totalScore || 0}/100
                </div>
                {selectedProject.feedback && (
                  <div><strong>Judge Feedback:</strong> {selectedProject.feedback}</div>
                )}
              </div>
              <button
                type="button"
                className="btn-outline-soft d-flex align-items-center gap-1"
                style={{ fontSize: 12, padding: '5px 12px' }}
                onClick={() => openScoreEditor(selectedProject)}
              >
                <MdEdit size={14} /> Edit Judge Score
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Admin Edit Judge Score Modal */}
      <Modal
        open={Boolean(editingScoreFor)}
        onClose={() => setEditingScoreFor(null)}
        title={editingScoreFor ? `Edit Judge Score — ${editingScoreFor.title || editingScoreFor.project}` : 'Edit Judge Score'}
        footer={
          <>
            <button type="button" className="btn-outline-soft" onClick={() => setEditingScoreFor(null)}>
              Cancel
            </button>
            <button type="submit" form="admin-score-form" className="btn-primary-soft" disabled={savingScore}>
              {savingScore ? 'Saving...' : 'Save Score'}
            </button>
          </>
        }
      >
        <form id="admin-score-form" onSubmit={handleSaveScore} className="d-flex flex-column gap-3">
          {[
            { key: 'innovation', label: 'Innovation (0-25)' },
            { key: 'uiUx', label: 'UI / UX Design (0-25)' },
            { key: 'techStack', label: 'Technical Stack (0-25)' },
            { key: 'feasibility', label: 'Feasibility & Impact (0-25)' },
          ].map((dim) => (
            <div key={dim.key}>
              <label className="form-label-sm">{dim.label}</label>
              <input
                type="number"
                min={0}
                max={25}
                className="input-soft"
                value={scoreForm[dim.key]}
                onChange={(e) =>
                  setScoreForm((prev) => ({
                    ...prev,
                    [dim.key]: Math.min(25, Math.max(0, Number(e.target.value) || 0)),
                  }))
                }
              />
            </div>
          ))}
          <div className="p-2 rounded-3 bg-light border d-flex justify-content-between align-items-center">
            <span className="fw-bold" style={{ fontSize: 13 }}>Total Score</span>
            <span className="fw-bold" style={{ fontSize: 16, color: '#2563EB' }}>
              {(Number(scoreForm.innovation) || 0) +
                (Number(scoreForm.uiUx) || 0) +
                (Number(scoreForm.techStack) || 0) +
                (Number(scoreForm.feasibility) || 0)}{' '}
              / 100
            </span>
          </div>
          <div>
            <label className="form-label-sm">Feedback</label>
            <textarea
              rows={3}
              className="input-soft"
              value={scoreForm.feedback}
              onChange={(e) => setScoreForm((prev) => ({ ...prev, feedback: e.target.value }))}
              placeholder="Judge / Admin evaluation notes..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
