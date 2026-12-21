import { api } from './api';

const notifyHackathonsUpdated = () => {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('codways_hackathons_sync');
      ch.postMessage({ type: 'hackathons-updated', at: Date.now() });
      ch.close();
    }
    window.dispatchEvent(new CustomEvent('codways:hackathons-updated'));
  } catch {
    // ignore broadcast errors in restricted environments
  }
};

export async function getHackathons() {
  try {
    const response = await api.get('/hackathons');
    return response.data;
  } catch (error) {
    console.error("Error fetching hackathons:", error);
    return [];
  }
}

export async function getHackathonById(id) {
  try {
    const response = await api.get(`/hackathons/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching hackathon with id ${id}:`, error);
    return null;
  }
}

export async function createHackathon(payload) {
  try {
    const response = await api.post('/hackathons', payload);
    notifyHackathonsUpdated();
    return response.data;
  } catch (error) {
    console.error("Error creating hackathon:", error);
    throw error;
  }
}

export async function updateHackathon(id, payload) {
  try {
    const response = await api.put(`/hackathons/${id}`, payload);
    notifyHackathonsUpdated();
    return response.data;
  } catch (error) {
    console.error(`Error updating hackathon with id ${id}:`, error);
    throw error;
  }
}

export async function deleteHackathon(id) {
  try {
    await api.delete(`/hackathons/${id}`);
    notifyHackathonsUpdated();
    return { success: true, id };
  } catch (error) {
    console.error(`Error deleting hackathon with id ${id}:`, error);
    throw error;
  }
}
