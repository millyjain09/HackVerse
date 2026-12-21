import { api } from './api';

// GET all submissions with optional filters
export async function getSubmissions(params) {
  try {
    const { data } = await api.get('/submissions', { params });
    return data;
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return [];
  }
}

// PATCH update submission status
export async function updateSubmissionStatus(id, status) {
  try {
    const { data } = await api.patch(`/submissions/${id}/status`, { status });
    return data;
  } catch (error) {
    console.error('Error updating submission status:', error);
    throw error;
  }
}

// PATCH score submission (for judges)
export async function scoreSubmission(id, payload) {
  try {
    const { data } = await api.patch(`/submissions/${id}/score`, payload);
    return data;
  } catch (error) {
    console.error('Error scoring submission:', error);
    throw error;
  }
}

// POST create submission (for participants)
export async function createSubmission(payload) {
  try {
    const { data } = await api.post('/submissions', payload);
    return data;
  } catch (error) {
    console.error('Error creating submission:', error);
    throw error;
  }
}

// GET user submissions
export async function getUserSubmissions(userId) {
  try {
    const { data } = await api.get(`/submissions/user/${userId}`);
    return data;
  } catch (error) {
    console.error('Error fetching user submissions:', error);
    return [];
  }
}
