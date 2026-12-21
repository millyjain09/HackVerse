import { api } from './api';

// GET /api/admin/teams
export async function getTeams() {
  try {
    const { data } = await api.get('/admin/teams');
    return data;
  } catch (error) {
    console.error('Error fetching teams:', error);
    return [];
  }
}
