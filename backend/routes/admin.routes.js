import express from 'express';
import mongoose from 'mongoose';
import crypto from 'crypto';
import User from '../models/User.js';
import Team from '../models/Team.js';
import Hackathon from '../models/Hackathon.js';
import Submission from '../models/Submission.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { evaluateTeamValidity } from '../utils/teamValidation.js';
import { getSmtpConfig, sendEmailWithFallback } from '../utils/mailer.js';

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

// ==========================================
// DASHBOARD STATS
// ==========================================
router.get('/dashboard', async (req, res) => {
  try {
    const [totalUsers, totalHackathons, totalTeams, pendingJudges, totalSubmissions] = await Promise.all([
      User.countDocuments(),
      Hackathon.countDocuments(),
      Team.countDocuments(),
      User.countDocuments({ role: 'judge', status: 'pending' }),
      Submission.countDocuments()
    ]);

    const participants = await User.countDocuments({ role: 'participant' });
    const judges = await User.countDocuments({ role: 'judge' });

    // Recent registrations per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentUsers = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let chart = recentUsers.map((m) => ({
      month: monthNames[m._id - 1] || 'Current',
      registrations: m.count,
    }));

    if (!chart.length) {
      chart = [
        { month: 'Jan', registrations: 42 },
        { month: 'Feb', registrations: 68 },
        { month: 'Mar', registrations: 120 },
        { month: 'Apr', registrations: 185 },
        { month: 'May', registrations: 240 },
        { month: 'Jun', registrations: 310 }
      ];
    }

    const hackathons = await Hackathon.find().sort({ createdAt: -1 }).limit(4);

    const recentActivity = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('fullName email role createdAt');

    const rawSubmissions = await Submission.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const recentSubmissions = rawSubmissions.map(s => ({
      id: s._id.toString(),
      team: s.teamName,
      hackathon: s.hackathonName,
      project: s.title,
      submittedAt: s.submittedAt || s.createdAt,
      status: s.status,
      repo: s.frontendRepo || s.backendRepo || '--'
    }));

    const stats = [
      { label: 'Total Users', value: totalUsers, change: '+12%', trend: 'up' },
      { label: 'Hackathons', value: totalHackathons, change: '+3', trend: 'up' },
      { label: 'Participants', value: participants, change: '+8%', trend: 'up' },
      { label: 'Teams', value: totalTeams, change: '+5', trend: 'up' },
      { label: 'Judges', value: judges, change: pendingJudges > 0 ? `${pendingJudges} pending` : 'All approved', trend: 'neutral' },
    ];

    res.json({ stats, chart, hackathons, recentSubmissions, recentActivity });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// ==========================================
// REPORTS & ANALYTICS
// ==========================================
router.get('/reports', async (req, res) => {
  try {
    const [hackathons, submissions, users] = await Promise.all([
      Hackathon.find(),
      Submission.find(),
      User.find()
    ]);

    const submissionsByHackathon = hackathons.map(h => ({
      name: h.name,
      submissions: submissions.filter(s => s.hackathonName === h.name || s.hackathonId === h._id.toString()).length || h.submissions || 0,
      participants: h.participants || 0
    }));

    const registrationTrend = [
      { month: 'Jan', participants: 42 },
      { month: 'Feb', participants: 68 },
      { month: 'Mar', participants: 120 },
      { month: 'Apr', participants: 185 },
      { month: 'May', participants: 240 },
      { month: 'Jun', participants: users.length || 310 }
    ];

    res.json({ registrationTrend, submissionsByHackathon });
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// ==========================================
// USERS MANAGEMENT
// ==========================================
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.patch('/users/:id/status', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'User not found' });
    }
    const normalizedStatus = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    const allowedStatuses = ['active', 'pending', 'approved', 'rejected', 'suspended'];
    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: normalizedStatus },
      { returnDocument: 'after', runValidators: true, select: '-password' }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

router.patch('/users/:id/role', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { role } = req.body;
    if (!['participant', 'judge', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { returnDocument: 'after', select: '-password' }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

router.patch('/users/:id/attendance', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { isPresent, hackathonId } = req.body;
    const presentBool = Boolean(isPresent);

    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (hackathonId) {
      if (!user.hackathonAttendance) {
        user.hackathonAttendance = new Map();
      }
      user.hackathonAttendance.set(String(hackathonId), presentBool);
      user.markModified('hackathonAttendance');
    } else {
      user.isPresent = presentBool;
    }

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user attendance' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'User not found' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ==========================================
// PARTICIPANTS
// ==========================================
router.get('/participants', async (req, res) => {
  try {
    const participants = await User.find({ role: 'participant' })
      .sort({ createdAt: -1 })
      .select('-password');
    res.json(participants);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

// ==========================================
// JUDGES MANAGEMENT
// ==========================================
router.get('/judges', async (req, res) => {
  try {
    const judges = await User.find({ role: 'judge' })
      .sort({ createdAt: -1 })
      .select('-password');
    res.json(judges);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch judges' });
  }
});

router.patch('/judges/:id/approve', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Judge not found' });
    }
    const judge = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { returnDocument: 'after', select: '-password' }
    );
    if (!judge) return res.status(404).json({ error: 'Judge not found' });
    res.json(judge);
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve judge' });
  }
});

router.patch('/judges/:id/reject', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Judge not found' });
    }
    const judge = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { returnDocument: 'after', select: '-password' }
    );
    if (!judge) return res.status(404).json({ error: 'Judge not found' });
    res.json(judge);
  } catch (error) {
    res.status(500).json({ error: 'Failed to reject judge' });
  }
});

router.delete('/judges/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Judge not found' });
    }
    const judge = await User.findByIdAndDelete(req.params.id);
    if (!judge) return res.status(404).json({ error: 'Judge not found' });
    res.json({ message: 'Judge removed', id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove judge' });
  }
});

// Invite judge: create or promote a judge account (remains pending until judge accepts via email link)
router.post('/judges/invite', async (req, res) => {
  try {
    const { name, email, expertise } = req.body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!trimmedName || !normalizedEmail) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }
    if (trimmedName.length < 3 || trimmedName.length > 50) {
      return res.status(400).json({ error: 'Full name must be between 3 and 50 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const inviteToken = crypto.randomBytes(24).toString('hex');
    const inviteExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const clientOrigin = (process.env.CLIENT_URL || req.get('origin') || 'http://localhost:5173').replace(/\/$/, '');
    const acceptUrl = `${clientOrigin}/judge-invite/accept?token=${inviteToken}`;
    const declineUrl = `${clientOrigin}/judge-invite/accept?token=${inviteToken}&action=decline`;

    const existing = await User.findOne({ email: normalizedEmail });
    let judgeUser;
    let statusCode = 201;

    if (existing) {
      existing.fullName = trimmedName;
      existing.role = 'judge';
      existing.status = 'pending';
      existing.invitedByAdmin = true;
      existing.judgeInviteToken = inviteToken;
      existing.judgeInviteExpires = inviteExpires;
      if (expertise) existing.college = expertise.trim();
      await existing.save();
      judgeUser = existing;
      statusCode = 200;
    } else {
      const tempPassword = `Jg@${crypto.randomBytes(4).toString('hex')}1!`;
      judgeUser = await User.create({
        fullName: trimmedName,
        email: normalizedEmail,
        password: tempPassword,
        role: 'judge',
        status: 'pending',
        invitedByAdmin: true,
        judgeInviteToken: inviteToken,
        judgeInviteExpires: inviteExpires,
        provider: 'local',
        isVerified: true,
        college: (expertise || '').trim() || 'Domain Specialist',
      });
    }

    let emailSent = false;
    const smtp = getSmtpConfig();
    if (smtp) {
      try {
        const mailOptions = {
          from: `"HackVerse" <${smtp.user}>`,
          replyTo: smtp.user,
          to: normalizedEmail,
          subject: 'You Are Invited as a Judge on HackVerse',
          text: `Hello ${judgeUser.fullName},\n\nYou have been invited to join the HackVerse judging panel (${judgeUser.college}).\n\nAccept your invitation to receive your login credentials:\n${acceptUrl}\n\nOr decline:\n${declineUrl}\n\nThis invitation expires in 7 days.`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 14px; color: #0e2342;">
              <h2 style="margin: 0 0 12px; font-size: 20px; color: #0e2342;">Judge Panel Invitation</h2>
              <p style="margin: 0 0 14px; font-size: 14px; color: #475569;">
                Hello <strong>${judgeUser.fullName}</strong>, you have been invited to join <strong>HackVerse</strong> as a Judge (${judgeUser.college}).
              </p>
              <p style="margin: 0 0 20px; font-size: 14px; color: #475569;">
                Click below to accept your invitation. Once accepted, your login credentials will be generated and emailed to you immediately.
              </p>
              <div style="display: flex; gap: 12px; margin: 20px 0;">
                <a href="${acceptUrl}" style="display: inline-block; background: #0e2342; color: #ffffff; text-decoration: none; padding: 12px 22px; border-radius: 999px; font-weight: 700; font-size: 14px;">
                  Accept Invitation
                </a>
                <a href="${declineUrl}" style="display: inline-block; background: #f1f5f9; color: #475569; text-decoration: none; padding: 12px 18px; border-radius: 999px; font-weight: 700; font-size: 14px;">
                  Decline
                </a>
              </div>
              <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">
                If the button doesn't work, copy this link: ${acceptUrl}
              </p>
            </div>
          `,
        };
        await sendEmailWithFallback(smtp, mailOptions);
        emailSent = true;
        console.log(`📧 Judge invitation email sent to ${normalizedEmail}`);
      } catch (mailError) {
        console.warn(`⚠️ Judge invitation email failed for ${normalizedEmail}:`, mailError?.message);
      }
    }

    res.status(statusCode).json({
      message: emailSent
        ? `Invitation email sent to ${normalizedEmail}. Pending judge acceptance.`
        : 'Judge invitation created. Pending judge acceptance.',
      emailSent,
      judge: {
        id: judgeUser._id,
        _id: judgeUser._id,
        fullName: judgeUser.fullName,
        name: judgeUser.fullName,
        email: judgeUser.email,
        expertise: judgeUser.college,
        status: judgeUser.status,
        invitedByAdmin: judgeUser.invitedByAdmin,
      },
    });
  } catch (error) {
    console.error('Invite judge error:', error);
    if (error.name === 'ValidationError') {
      const firstErr = Object.values(error.errors || {})[0]?.message || 'Invalid judge details.';
      return res.status(400).json({ error: firstErr });
    }
    res.status(500).json({ error: 'Failed to invite judge' });
  }
});

// ==========================================
// TEAMS
// ==========================================
router.get('/teams', async (req, res) => {
  try {
    const [teams, hackathons] = await Promise.all([
      Team.find()
        .populate('leader', 'fullName email college course location skills github portfolio participationType status isPresent isVerified')
        .populate('members', 'fullName email college course location skills github portfolio participationType status isPresent isVerified')
        .sort({ createdAt: -1 }),
      Hackathon.find().select('name teamSize'),
    ]);

    const hackById = new Map(hackathons.map((h) => [h._id.toString(), h]));
    const enriched = teams.map((t) => {
      const obj = t.toObject();
      const hackathon = hackById.get(String(obj.hackathonId)) || null;
      const validation = evaluateTeamValidity(obj, hackathon);
      return {
        ...obj,
        minSize: validation.minSize,
        maxSize: validation.maxSize,
        isValid: validation.isValid,
        validation,
      };
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

export default router;
