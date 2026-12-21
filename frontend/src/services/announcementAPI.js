import { api } from './api';

// GET all announcements
export async function getAnnouncements() {
  try {
    const { data } = await api.get('/announcements');
    return data;
  } catch (error) {
    console.error('Error fetching announcements:', error);
    return [];
  }
}

// POST new announcement
export async function createAnnouncement(payload) {
  try {
    const { data } = await api.post('/announcements', payload);
    return data;
  } catch (error) {
    console.error('Error creating announcement:', error);
    throw error;
  }
}

// PATCH publish announcement
export async function publishAnnouncement(id) {
  try {
    const { data } = await api.patch(`/announcements/${id}/publish`);
    return data;
  } catch (error) {
    console.error('Error publishing announcement:', error);
    throw error;
  }
}

// DELETE announcement
export async function deleteAnnouncement(id) {
  try {
    const { data } = await api.delete(`/announcements/${id}`);
    return data;
  } catch (error) {
    console.error('Error deleting announcement:', error);
    throw error;
  }
}
