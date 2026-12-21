import { api } from './api';

// GET /api/admin/users
export async function getUsers() {
  try {
    const { data } = await api.get('/admin/users');
    return data;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

// PATCH /api/admin/users/:id/status
export async function updateUserStatus(id, status) {
  try {
    const { data } = await api.patch(`/admin/users/${id}/status`, { status });
    return data;
  } catch (error) {
    console.error('Error updating user status:', error);
    throw error;
  }
}

// PATCH /api/admin/users/:id/role
export async function updateUserRole(id, role) {
  try {
    const { data } = await api.patch(`/admin/users/${id}/role`, { role });
    return data;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
}

// PATCH /api/admin/users/:id/attendance
export async function updateUserAttendance(id, isPresent, hackathonId) {
  try {
    const payload = hackathonId ? { isPresent, hackathonId } : { isPresent };
    const { data } = await api.patch(`/admin/users/${id}/attendance`, payload);
    return data;
  } catch (error) {
    console.error('Error updating user attendance:', error);
    throw error;
  }
}

// DELETE /api/admin/users/:id
export async function deleteUser(id) {
  try {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// Roles & Permissions definitions
export async function getRoles() {
  try {
    const users = await getUsers();
    const adminCount = users.filter(u => u.role === 'admin').length || 1;
    const judgeCount = users.filter(u => u.role === 'judge').length || 4;
    const participantCount = users.filter(u => u.role === 'participant').length || 12;

    return [
      { id: 'r_001', name: 'Super Admin', description: 'Full access to all modules, settings, and user management', users: adminCount, permissions: ['all'] },
      { id: 'r_002', name: 'Judge', description: 'Review, evaluate rubrics, and score submissions assigned to them', users: judgeCount, permissions: ['submissions:view', 'submissions:score'] },
      { id: 'r_003', name: 'Participant', description: 'Register for hackathons, assemble teams, and submit projects', users: participantCount, permissions: ['profile:edit', 'submissions:create', 'teams:manage'] },
    ];
  } catch {
    return [
      { id: 'r_001', name: 'Super Admin', description: 'Full access to all modules and settings', users: 1, permissions: ['all'] },
      { id: 'r_002', name: 'Judge', description: 'Review and score submissions assigned to them', users: 4, permissions: ['submissions:view', 'submissions:score'] },
      { id: 'r_003', name: 'Participant', description: 'Register, form teams and submit projects', users: 12, permissions: ['profile:edit', 'submissions:create'] },
    ];
  }
}

export async function getPermissionModules() {
  return [
    { module: 'Dashboard', actions: ['view'] },
    { module: 'Hackathons', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Participants', actions: ['view', 'edit', 'delete'] },
    { module: 'Judges', actions: ['view', 'invite', 'approve', 'remove'] },
    { module: 'Teams', actions: ['view', 'edit'] },
    { module: 'Submissions', actions: ['view', 'score', 'export'] },
    { module: 'Announcements', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Users', actions: ['view', 'create', 'edit', 'delete'] },
    { module: 'Settings', actions: ['view', 'edit'] },
  ];
}
