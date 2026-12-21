import express from 'express';
import mongoose from 'mongoose';
import Team from '../models/Team.js';
import User from '../models/User.js';
import Hackathon from '../models/Hackathon.js';
import { protect } from '../middleware/auth.middleware.js';
import { parseTeamSizeBounds, evaluateTeamValidity } from '../utils/teamValidation.js';

const router = express.Router();

// All team routes require authentication
router.use(protect);

// Helper to generate a unique 6-character uppercase invite code
async function generateUniqueInviteCode() {
  for (let i = 0; i < 10; i++) {
    const candidate = 'CW' + Math.floor(1000 + Math.random() * 9000);
    const exists = await Team.exists({ inviteCode: candidate });
    if (!exists) return candidate;
  }
  return 'CW' + Date.now().toString(36).slice(-4).toUpperCase();
}

const attachValidationToTeams = async (teams) => {
  if (!Array.isArray(teams) || teams.length === 0) return [];
  const validHackIds = [
    ...new Set(
      teams
        .map((t) => t.hackathonId)
        .filter((id) => id && mongoose.Types.ObjectId.isValid(id))
    ),
  ];

  const hackathons = validHackIds.length
    ? await Hackathon.find({ _id: { $in: validHackIds } }).select('name teamSize')
    : [];
  const hackById = new Map(hackathons.map((h) => [h._id.toString(), h]));

  return teams.map((team) => {
    const obj = typeof team.toObject === 'function' ? team.toObject() : { ...team };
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
};

// ==========================================
// 1. GET ALL TEAMS FOR A USER (Used by MyTeams.jsx)
// ==========================================
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId || userId === 'undefined' || userId === 'null' || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(200).json({ hasTeams: false, teams: [] });
    }

    if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const teams = await Team.find({ members: userId })
      .populate('members', 'fullName email college participationType skills isVerified')
      .sort({ createdAt: -1 });

    if (!teams || teams.length === 0) {
      return res.status(200).json({ hasTeams: false, teams: [] });
    }

    const enrichedTeams = await attachValidationToTeams(teams);
    res.status(200).json({ hasTeams: true, teams: enrichedTeams });
  } catch (error) {
    console.error('Error fetching teams for user:', error);
    res.status(200).json({ hasTeams: false, teams: [], error: 'Failed to fetch teams' });
  }
});

// ==========================================
// 2. JOIN A SQUAD BY INVITE CODE
// ==========================================
router.post('/join', async (req, res) => {
  try {
    const { inviteCode, userId } = req.body;

    if (!inviteCode) {
      return res.status(400).json({ error: 'Invite code is required.' });
    }

    const targetUserId = req.user.role === 'admin' && userId && mongoose.Types.ObjectId.isValid(userId)
      ? userId
      : req.user._id;

    const joiningUser = await User.findById(targetUserId);
    if (!joiningUser) {
      return res.status(404).json({ error: 'User account not found.' });
    }
    if (!joiningUser.isVerified) {
      return res.status(403).json({
        error: 'Only verified participants can join a team. Please verify your email via OTP during hackathon registration.',
      });
    }

    const team = await Team.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: 'Invalid or expired Invite Code.' });
    }

    const alreadyMember = team.members.some((m) => m.toString() === joiningUser._id.toString());
    if (alreadyMember) {
      return res.status(400).json({ error: 'You are already a member of this squad.' });
    }

    const hackathon = mongoose.Types.ObjectId.isValid(team.hackathonId)
      ? await Hackathon.findById(team.hackathonId).select('name teamSize')
      : null;
    const { minSize, maxSize } = hackathon
      ? parseTeamSizeBounds(hackathon.teamSize)
      : { minSize: team.minSize || 2, maxSize: team.maxSize || 4 };

    if (team.members.length >= maxSize) {
      return res.status(400).json({ error: `This squad has reached its maximum size (${maxSize} members).` });
    }

    team.members.push(joiningUser._id);
    team.minSize = minSize;
    team.maxSize = maxSize;
    if (team.members.length >= maxSize) {
      team.status = 'Complete';
    }
    await team.save();

    await User.findByIdAndUpdate(joiningUser._id, {
      participationType: 'MEMBER',
      $addToSet: {
        teams: team._id,
        ...(team.hackathonId ? { registeredHackathons: team.hackathonId } : {}),
      },
    }).catch(() => {});

    const populated = await Team.findById(team._id).populate(
      'members',
      'fullName email college participationType skills isVerified'
    );
    const [enrichedTeam] = await attachValidationToTeams([populated]);

    res.status(200).json({
      success: true,
      message: `Successfully joined ${team.name}!`,
      team: enrichedTeam,
    });
  } catch (err) {
    console.error('Error joining team by code:', err);
    res.status(500).json({ error: 'Failed to join team.' });
  }
});

// ==========================================
// 3. CREATE A NEW SQUAD DIRECTLY
// ==========================================
router.post('/create', async (req, res) => {
  try {
    const { name, hackathonId, hackathonName, leaderId } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Team name is required.' });
    }

    const effectiveLeaderId = req.user.role === 'admin' && leaderId && mongoose.Types.ObjectId.isValid(leaderId)
      ? leaderId
      : req.user._id;

    const leader = await User.findById(effectiveLeaderId);
    if (!leader) {
      return res.status(404).json({ error: 'Leader account not found.' });
    }
    if (!leader.isVerified) {
      return res.status(403).json({
        error: 'Only verified participants can create a team. Please verify your email via OTP during hackathon registration.',
      });
    }

    const trimmedHackathonName = (hackathonName || '').trim();
    if (!trimmedHackathonName && (!hackathonId || !mongoose.Types.ObjectId.isValid(hackathonId))) {
      return res.status(404).json({ error: 'No hackathon found' });
    }

    let matchedHackathon = null;
    if (hackathonId && mongoose.Types.ObjectId.isValid(hackathonId)) {
      matchedHackathon = await Hackathon.findById(hackathonId);
    }
    if (!matchedHackathon && trimmedHackathonName) {
      const escaped = trimmedHackathonName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      matchedHackathon = await Hackathon.findOne({
        name: { $regex: new RegExp(`^${escaped}$`, 'i') },
      });
    }

    if (!matchedHackathon) {
      return res.status(404).json({ error: 'No hackathon found' });
    }

    // Ensure hackathon is Upcoming or Ongoing (not Draft, Cancelled, or Completed/expired)
    if (matchedHackathon.status === 'Draft' || matchedHackathon.status === 'Cancelled' || matchedHackathon.status === 'Completed') {
      return res.status(400).json({ error: 'No hackathon found (only upcoming or ongoing hackathons are eligible).' });
    }

    if (matchedHackathon.endDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const end = new Date(matchedHackathon.endDate);
      end.setHours(23, 59, 59, 999);
      if (end < today) {
        return res.status(400).json({ error: 'No hackathon found (this hackathon has already ended).' });
      }
    }

    const { minSize, maxSize } = parseTeamSizeBounds(matchedHackathon.teamSize);
    const generatedCode = await generateUniqueInviteCode();

    const newTeam = new Team({
      name: name.trim(),
      inviteCode: generatedCode,
      hackathonId: matchedHackathon._id.toString(),
      hackathonName: matchedHackathon.name,
      leader: leader._id,
      members: [leader._id],
      minSize,
      maxSize,
      status: 'Forming',
    });

    await newTeam.save();
    await User.findByIdAndUpdate(leader._id, {
      participationType: 'LEADER',
      $addToSet: {
        teams: newTeam._id,
        registeredHackathons: matchedHackathon._id.toString(),
      },
    }).catch(() => {});

    const populated = await Team.findById(newTeam._id).populate(
      'members',
      'fullName email college participationType skills isVerified'
    );
    const [enrichedTeam] = await attachValidationToTeams([populated]);

    res.status(201).json({
      success: true,
      message: `Squad ${newTeam.name} created successfully!`,
      team: enrichedTeam,
    });
  } catch (err) {
    console.error('Error creating team:', err);
    res.status(500).json({ error: 'Failed to create team.' });
  }
});

// ==========================================
// 4. GET A SPECIFIC TEAM BY TEAM ID (Used by TeamWorkspace.jsx)
// ==========================================
router.get('/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;

    if (!teamId || !mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(404).json({ hasTeam: false, error: 'Invalid Team ID' });
    }

    const team = await Team.findById(teamId).populate(
      'members',
      'fullName email college participationType skills isVerified'
    );

    if (!team) {
      return res.status(404).json({ hasTeam: false, error: 'Team not found' });
    }

    const isMember = team.members.some((m) => m._id.toString() === req.user._id.toString());
    if (!['admin', 'judge'].includes(req.user.role) && !isMember) {
      return res.status(403).json({ hasTeam: false, error: 'Access denied' });
    }

    const [enrichedTeam] = await attachValidationToTeams([team]);
    res.status(200).json({ hasTeam: true, team: enrichedTeam });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch team details' });
  }
});

export default router;
