import { api } from './api';
import { recentSubmissions, recentActivity } from '../data/admin/mockDashboard';

// GET /api/admin/dashboard
export async function getDashboardData() {
  try {
    const { data } = await api.get('/admin/dashboard');

    // Transform backend stats into the shape StatsCard expects
    const statsMap = {
      'Total Users': { key: 'users', icon: 'people', color: 'purple', title: 'Total Users' },
      'Hackathons': { key: 'hackathons', icon: 'calendar', color: 'primary', title: 'Hackathons' },
      'Participants': { key: 'participants', icon: 'people', color: 'teal', title: 'Participants' },
      'Teams': { key: 'teams', icon: 'judge', color: 'orange', title: 'Teams' },
      'Judges': { key: 'judges', icon: 'judge', color: 'green', title: 'Judges' },
    };

    const stats = (data.stats || []).map((s) => {
      const meta = statsMap[s.label] || { key: s.label, icon: 'people', color: 'primary', title: s.label };
      return {
        key: meta.key,
        title: meta.title,
        value: s.value,
        subtitle: s.change || '',
        color: meta.color,
        icon: meta.icon,
      };
    });

    // Transform chart data: backend gives {month, registrations}, chart expects {month, participants}
    const chart = (data.chart || []).map((c) => ({
      month: c.month,
      participants: c.registrations,
    }));

    return {
      stats,
      chart,
      hackathons: data.hackathons || [],
      recentSubmissions: data.recentSubmissions?.length ? data.recentSubmissions : recentSubmissions,
      recentActivity: data.recentActivity?.length
        ? data.recentActivity.map((u, i) => ({
            id: `ac_${i}`,
            type: 'user',
            text: `${u.fullName} (${u.role}) joined the platform`,
            by: 'System',
            time: u.createdAt,
          }))
        : recentActivity,
    };
  } catch (error) {
    console.error('Dashboard API error:', error);
    // Fall back to mock data so the UI still works while backend starts
    const { dashboardStats, registrationData } = await import('../data/admin/mockDashboard');
    const { hackathons } = await import('../data/admin/mockHackathons');
    return {
      stats: dashboardStats,
      chart: registrationData,
      hackathons: hackathons.slice(0, 4),
      recentSubmissions,
      recentActivity,
    };
  }
}
