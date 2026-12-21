import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MdAdd, MdOutlineDeleteOutline, MdOutlineMailOutline } from 'react-icons/md';
import SearchBar from '../../components/admin/common/SearchBar';
import Avatar from '../../components/admin/common/Avatar';
import Loader from '../../components/admin/common/Loader';
import EmptyState from '../../components/admin/common/EmptyState';
import Modal from '../../components/admin/common/Modal';
import StatusBadge from '../../components/admin/common/StatusBadge';
import { getJudges, inviteJudge, approveJudge, removeJudge } from '../../services/judgeAPI';
import { JUDGE_STATUS } from '../../constants/admin/statusColors';
import '../../components/admin/tables/HackathonTable.css';

export default function Judges() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [judges, setJudges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(searchParams.get('invite') === '1');
  const [form, setForm] = useState({ name: '', email: '', expertise: '' });

  useEffect(() => { getJudges().then((data) => {
    // Normalize backend fields
    const normalized = data.map((j) => ({
      id: j._id || j.id,
      name: j.fullName || j.name || 'Unknown',
      email: j.email,
      expertise: j.college || j.expertise || '—',
      hackathons: j.registeredHackathons || [],
      invitedOn: j.createdAt ? new Date(j.createdAt).toLocaleDateString() : '—',
      status: j.status || 'pending',
      invitedByAdmin: Boolean(j.invitedByAdmin),
    }));
    setJudges(normalized); setLoading(false); }); }, []);

  const filtered = useMemo(
    () => judges.filter((j) => {
      const name = (j.name || '').toLowerCase();
      const expertise = (j.expertise || '').toLowerCase();
      return name.includes(search.toLowerCase()) || expertise.includes(search.toLowerCase());
    }),
    [judges, search]
  );

  const closeModal = () => { setModalOpen(false); setSearchParams({}); };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 3) {
      alert('Full name must be at least 3 characters.');
      return;
    }
    try {
      const invited = await inviteJudge({ name: form.name.trim(), email: form.email.trim(), expertise: form.expertise.trim() });
      const normalized = {
        id: invited._id || invited.id || `j_${Date.now()}`,
        name: invited.fullName || invited.name || form.name,
        email: invited.email || form.email,
        expertise: invited.expertise || form.expertise,
        hackathons: [],
        invitedOn: new Date().toLocaleDateString(),
        status: invited.status || 'pending',
        invitedByAdmin: Boolean(invited.invitedByAdmin ?? true),
      };
      setJudges((prev) => [normalized, ...prev.filter((j) => j.id !== normalized.id && j.email !== normalized.email)]);
      closeModal();
      setForm({ name: '', email: '', expertise: '' });
    } catch (err) {
      alert(err?.response?.data?.error || 'Failed to invite judge');
    }
  };

  const handleApprove = async (id) => {
    const updated = await approveJudge(id);
    setJudges((prev) => prev.map((j) => (j.id === id ? { ...j, status: updated.status || 'approved' } : j)));
  };

  const handleRemove = async (id) => { await removeJudge(id); setJudges((prev) => prev.filter((j) => j.id !== id && j._id !== id)); };

  if (loading) return <Loader fullHeight label="Loading judges..." />;

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Judges</h1>
          <p className="page-subtitle mb-0">Manage judging panel and hackathon assignments.</p>
        </div>
        <button className="btn-primary-soft" onClick={() => setModalOpen(true)}><MdAdd size={18} /> Invite Judge</button>
      </div>

      <div className="section-card mb-3" style={{ maxWidth: 340 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search judges by name or expertise..." />
      </div>

      <div className="section-card">
        {!filtered.length ? <EmptyState title="No judges found" /> : (
          <div className="scroll-x">
            <table className="dd-table">
              <thead>
                <tr><th>Judge</th><th>Expertise</th><th>Assigned Hackathons</th><th>Invited On</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th></tr>
              </thead>
              <tbody>
                {filtered.map((j) => (
                  <tr key={j.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={j.name} size={32} />
                        <div>
                          <div style={{ fontWeight: 600 }}>{j.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{j.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{j.expertise}</td>
                    <td>{Array.isArray(j.hackathons) ? j.hackathons.join(', ') || '--' : '--'}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{j.invitedOn}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <StatusBadge status={j.status} map={JUDGE_STATUS} />
                        {j.status === 'pending' && j.invitedByAdmin && (
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Awaiting judge acceptance</span>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {j.status === 'pending' && (
                          <button className="btn-outline-soft" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => handleApprove(j.id)}>
                            Approve
                          </button>
                        )}
                        <button className="dd-row-menu-btn" onClick={() => handleRemove(j.id)} aria-label="Remove judge">
                          <MdOutlineDeleteOutline size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Invite Judge"
        footer={<>
          <button className="btn-outline-soft" onClick={closeModal}>Cancel</button>
          <button className="btn-primary-soft" form="invite-judge-form" type="submit"><MdOutlineMailOutline /> Send Invite</button>
        </>}
      >
        <form id="invite-judge-form" onSubmit={handleInvite} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label-sm">Full Name</label>
            <input className="input-soft" required minLength={3} maxLength={50} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dr. Jane Cooper" />
          </div>
          <div>
            <label className="form-label-sm">Email Address</label>
            <input type="email" className="input-soft" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane.cooper@example.com" />
          </div>
          <div>
            <label className="form-label-sm">Area of Expertise</label>
            <input className="input-soft" required value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} placeholder="e.g. Machine Learning" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
