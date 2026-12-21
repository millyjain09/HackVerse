import { api } from './api';

export async function getReportsOverview() {
  try {
    const [dashRes, hackathonsRes, submissionsRes] = await Promise.all([
      api.get('/admin/dashboard'),
      api.get('/hackathons'),
      api.get('/submissions')
    ]);

    const dashboardData = dashRes.data || {};
    const hackathons = hackathonsRes.data || [];
    const submissions = submissionsRes.data || [];

    // Group submissions by hackathon name
    const submissionsByHackathon = hackathons.map((h) => {
      const hackName = h.name;
      const count = submissions.filter(s => s.hackathon === hackName || s.hackathonId === h._id?.toString()).length || h.submissions || 0;
      return {
        name: hackName,
        submissions: count,
        participants: h.participants || 0
      };
    });

    // Registration trend from dashboard chart or default
    const registrationTrend = (dashboardData.chart || []).map(c => ({
      month: c.month,
      participants: c.registrations || c.participants || 0
    }));

    return {
      registrationTrend: registrationTrend.length ? registrationTrend : [
        { month: 'Jan', participants: 42 },
        { month: 'Feb', participants: 68 },
        { month: 'Mar', participants: 120 },
        { month: 'Apr', participants: 185 },
        { month: 'May', participants: 240 },
        { month: 'Jun', participants: 310 }
      ],
      submissionsByHackathon: submissionsByHackathon.length ? submissionsByHackathon : [
        { name: 'Code the Future 2026', submissions: 24, participants: 148 },
        { name: 'Hackforge 3.0', submissions: 42, participants: 230 },
        { name: 'Innovate to Elevate 2026', submissions: 58, participants: 310 }
      ]
    };
  } catch (error) {
    console.error('Error fetching reports overview:', error);
    return {
      registrationTrend: [
        { month: 'Jan', participants: 42 },
        { month: 'Feb', participants: 68 },
        { month: 'Mar', participants: 120 },
        { month: 'Apr', participants: 185 },
        { month: 'May', participants: 240 },
        { month: 'Jun', participants: 310 }
      ],
      submissionsByHackathon: [
        { name: 'Code the Future 2026', submissions: 24, participants: 148 },
        { name: 'Hackforge 3.0', submissions: 42, participants: 230 },
        { name: 'Innovate to Elevate 2026', submissions: 58, participants: 310 }
      ]
    };
  }
}
