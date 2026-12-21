import { useEffect, useMemo, useState } from 'react';
import { MdAdd } from 'react-icons/md';
import SearchBar from "../../components/admin/common/SearchBar";
import Avatar from '../../components/admin/common/Avatar';
import Loader from '../../components/admin/common/Loader';
import EmptyState from '../../components/admin/common/EmptyState';
import StatusBadge from '../../components/admin/common/StatusBadge';
import { getUsers, updateUserStatus, updateUserAttendance } from '../../services/userAPI';
import { api } from '../../services/api';
import { USER_STATUS } from '../../constants/admin/statusColors';
import { formatRelativeTime } from '../../utils/admin/formatDate';
import '../../components/admin/tables/HackathonTable.css';

const ROLE_FILTERS = ['All', 'admin', 'judge', 'participant'];

export default function Users() {
  const [users, setUsers] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');

  useEffect(() => {
    Promise.all([
      getUsers(),
      api.get('/hackathons').then((r) => r.data || []).catch(() => []),
    ]).then(([data, hkData]) => {
      const normalized = data.map((u) => ({
        id: u._id || u.id,
        name: u.fullName || u.name || 'Unknown',
        email: u.email,
        role: u.role,
        status: u.status || 'active',
        isPresent: Boolean(u.isPresent),
        hackathonAttendance: u.hackathonAttendance || {},
        registeredHackathons: u.registeredHackathons || [],
        lastActive: u.updatedAt || u.createdAt || '--',
      }));
      setUsers(normalized);
      setHackathons(hkData);
      if (hkData.length > 0) {
        setSelectedHackathonId(hkData[0]._id || hkData[0].id || '');
      }
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => users.filter((u) => {
    const matchSearch = (u.name || '').toLowerCase().includes(search.toLowerCase()) || (u.email || '').toLowerCase().includes(search.toLowerCase());
    const matchRole = role === 'All' || u.role === role;
    return matchSearch && matchRole;
  }), [users, search, role]);

  const toggleStatus = async (u) => {
    const isSuspended = (u.status || '').toLowerCase() === 'suspended';
    const next = isSuspended ? 'active' : 'suspended';
    await updateUserStatus(u.id, next);
    setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, status: next } : x)));
  };

  const isUserPresent = (u) => {
    if (selectedHackathonId) {
      return Boolean(u.hackathonAttendance?.[selectedHackathonId]);
    }
    return Boolean(u.isPresent);
  };

  const toggleAttendance = async (u) => {
    const next = !isUserPresent(u);
    const updated = await updateUserAttendance(u.id, next, selectedHackathonId || undefined);
    setUsers((prev) =>
      prev.map((x) =>
        x.id === u.id
          ? {
              ...x,
              isPresent: Boolean(updated?.isPresent ?? x.isPresent),
              hackathonAttendance: updated?.hackathonAttendance || {
                ...x.hackathonAttendance,
                ...(selectedHackathonId ? { [selectedHackathonId]: next } : {}),
              },
            }
          : x
      )
    );
  };

  if (loading) return <Loader fullHeight label="Loading users..." />;

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle mb-0">{users.length} accounts across every role on the platform.</p>
        </div>
        <button className="btn-primary-soft"><MdAdd size={18} /> Add User</button>
      </div>

      <div className="section-card mb-3">
        <div className="d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between mb-3">
          <div style={{ maxWidth: 340, width: '100%' }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search by name or email..." />
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>Attendance Hackathon:</span>
            <select
              className="input-soft"
              style={{ maxWidth: 260 }}
              value={selectedHackathonId}
              onChange={(e) => setSelectedHackathonId(e.target.value)}
            >
              <option value="">Global (Default)</option>
              {hackathons.map((h) => (
                <option key={h._id || h.id} value={h._id || h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          {ROLE_FILTERS.map((r) => (
            <button key={r} className={`dd-filter-chip${role === r ? ' active' : ''}`} onClick={() => setRole(r)}>{r}</button>
          ))}
        </div>
      </div>

      <div className="section-card">
        {!filtered.length ? <EmptyState title="No users found" /> : (
          <div className="scroll-x">
            <table className="dd-table">
              <thead><tr><th>User</th><th>Role</th><th>Last Active</th><th>Status</th><th>Attendance</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={u.name} size={32} />
                        <div>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{u.role}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.lastActive === '--' ? '--' : formatRelativeTime(u.lastActive)}</td>
                    <td><StatusBadge status={u.status} map={USER_STATUS} /></td>
                    <td>
                      {(() => {
                        const present = isUserPresent(u);
                        return (
                          <button
                            className="btn-outline-soft"
                            style={{
                              fontSize: 12,
                              padding: '5px 10px',
                              background: present ? '#E9FBF0' : '#FEF2F2',
                              color: present ? '#15803D' : '#B91C1C',
                              borderColor: present ? '#BBF7D0' : '#FECACA',
                            }}
                            onClick={() => toggleAttendance(u)}
                            title="Toggle present/absent for selected hackathon"
                          >
                            {present ? 'Present ✓' : 'Absent (Mark Present)'}
                          </button>
                        );
                      })()}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn-outline-soft" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => toggleStatus(u)}>
                        {(u.status || '').toLowerCase() === 'suspended' ? 'Activate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
