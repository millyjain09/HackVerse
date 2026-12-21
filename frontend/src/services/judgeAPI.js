import { api } from './api';

// GET /api/admin/judges
export async function getJudges() {
  try {
    const { data } = await api.get('/admin/judges');
    return data;
  } catch (error) {
    console.error('Error fetching judges:', error);
    return [];
  }
}

// POST /api/admin/judges/invite
export async function inviteJudge(payload) {
  try {
    const { data } = await api.post('/admin/judges/invite', payload);
    return data.judge || data;
  } catch (error) {
    console.error('Error inviting judge:', error);
    throw error;
  }
}

// PATCH /api/admin/judges/:id/approve
export async function approveJudge(id) {
  try {
    const { data } = await api.patch(`/admin/judges/${id}/approve`);
    return data;
  } catch (error) {
    console.error('Error approving judge:', error);
    throw error;
  }
}

// DELETE /api/admin/judges/:id
export async function removeJudge(id) {
  try {
    const { data } = await api.delete(`/admin/judges/${id}`);
    return data;
  } catch (error) {
    console.error('Error removing judge:', error);
    throw error;
  }
}
