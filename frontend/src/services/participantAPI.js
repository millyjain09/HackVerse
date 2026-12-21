import { api } from './api';

// GET /api/admin/participants
export async function getParticipants() {
  try {
    const { data } = await api.get('/admin/participants');
    return data;
  } catch (error) {
    console.error('Error fetching participants:', error);
    return [];
  }
}

export async function deleteParticipant(id) {
  try {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  } catch (error) {
    console.error('Error deleting participant:', error);
    throw error;
  }
}
