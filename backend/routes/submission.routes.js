import express from 'express';
import mongoose from 'mongoose';
import Submission from '../models/Submission.js';
import Team from '../models/Team.js';
import User from '../models/User.js';
import Hackathon from '../models/Hackathon.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { evaluateTeamValidity } from '../utils/teamValidation.js';

const router = express.Router();

// GET all submissions with optional filters (Admin & Judge)
router.get('/', protect, authorize('admin', 'judge'), async (req, res) => {
  try {
    const { hackathonId, status, teamId } = req.query;
    const filter = {};
    if (hackathonId) filter.hackathonId = hackathonId;
    if (status && status !== 'All') filter.status = status;
    if (teamId) filter.teamId = teamId;

    const submissions = await Submission.find(filter)
      .populate('submittedBy', 'fullName email')
      .populate('teamId', 'name inviteCode')
      .sort({ createdAt: -1 });

    // Map for frontend consumption
    const formatted = submissions.map(s => ({
      _id: s._id,
      id: s._id.toString(),
      team: s.teamName || (s.teamId?.name) || 'Solo Submitter',
      hackathon: s.hackathonName || 'Hackathon',
      hackathonId: s.hackathonId,
      project: s.title,
      title: s.title,
      tagline: s.tagline || '',
      description: s.description || '',
      problem: s.problem || '',
      solution: s.solution || '',
      techStack: s.techStack || [],
      submittedAt: s.submittedAt || s.createdAt,
      submittedOn: new Date(s.submittedAt || s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: s.status,
      repo: s.frontendRepo || s.backendRepo || '--',
      frontendRepo: s.frontendRepo || '',
      backendRepo: s.backendRepo || '',
      liveUrl: s.liveUrl || '',
      videoUrl: s.videoUrl || '',
      round: s.round || 'Round 1',
      scores: s.scores || { innovation: 0, uiUx: 0, techStack: 0, feasibility: 0, totalScore: 0 },
      feedback: s.feedback || '',
      judgedBy: s.judgedBy,
      judgedByName: s.judgedByName || '',
      submitterName: s.submitterName || s.submittedBy?.fullName || '',
      submitterEmail: s.submittedBy?.email || ''
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// GET submissions for a specific user (or their teams)
router.get('/user/:userId', protect, async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.json([]);
    }
    if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Find teams the user is member of
    const userTeams = await Team.find({ members: userId }).select('_id');
    const teamIds = userTeams.map(t => t._id);

    const submissions = await Submission.find({
      $or: [
        { submittedBy: userId },
        { teamId: { $in: teamIds } }
      ]
    }).sort({ createdAt: -1 });

    const formatted = submissions.map(s => ({
      id: s._id.toString(),
      _id: s._id,
      round: s.round,
      hackathon: s.hackathonName,
      hackathonId: s.hackathonId,
      projectName: s.title,
      title: s.title,
      tagline: s.tagline,
      description: s.description,
      submittedOn: new Date(s.submittedAt || s.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: s.status,
      feedback: s.feedback || null,
      scores: s.scores,
      liveUrl: s.liveUrl,
      frontendRepo: s.frontendRepo,
      videoUrl: s.videoUrl
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Error fetching user submissions:', error);
    res.status(500).json({ error: 'Failed to fetch user submissions' });
  }
});

// GET single submission by ID
router.get('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    const submission = await Submission.findById(req.params.id)
      .populate('submittedBy', 'fullName email')
      .populate('teamId', 'name members inviteCode');

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    const isOwner = submission.submittedBy?._id?.toString() === req.user._id.toString();
    const isTeamMember = submission.teamId?.members?.some((m) => m.toString() === req.user._id.toString());
    if (!['admin', 'judge'].includes(req.user.role) && !isOwner && !isTeamMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(submission);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch submission details' });
  }
});

// POST new project submission
router.post('/', protect, async (req, res) => {
  try {
    const {
      projectName,
      title,
      tagline,
      problem,
      solution,
      techStack,
      frontendRepo,
      backendRepo,
      liveUrl,
      videoLink,
      videoUrl,
      hackathonId,
      hackathonName,
      teamId,
      teamName,
      userId,
      round
    } = req.body;

    const projectTitle = (projectName || title || '').trim();
    if (!projectTitle) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    const effectiveUserId = req.user.role === 'admin' && userId && mongoose.Types.ObjectId.isValid(userId)
      ? userId
      : req.user._id;

    let submitterName = req.user.fullName || 'Participant';
    if (effectiveUserId.toString() !== req.user._id.toString()) {
      const u = await User.findById(effectiveUserId);
      if (u) submitterName = u.fullName;
    }

    // Ensure hackathon info
    let finalHackathonName = hackathonName || 'Hackathon';
    let finalHackathonId = hackathonId || 'general';
    let targetHackathon = null;

    if (hackathonId && /^[0-9a-fA-F]{24}$/.test(hackathonId)) {
      targetHackathon = await Hackathon.findById(hackathonId);
      if (targetHackathon) {
        finalHackathonName = targetHackathon.name;
        finalHackathonId = targetHackathon._id.toString();
      }
    }

    // Enforce valid team requirement: all members verified and member count within valid range
    if (!teamId || !mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({
        error: 'A valid team is required to submit a project. Individual submissions are not allowed.',
      });
    }

    const team = await Team.findById(teamId).populate('members', 'fullName email isVerified');
    if (!team) {
      return res.status(404).json({ error: 'Selected team was not found.' });
    }

    if (req.user.role !== 'admin' && !team.members.some((m) => m._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ error: 'You can only submit for a team you belong to.' });
    }

    if (!targetHackathon && team.hackathonId && mongoose.Types.ObjectId.isValid(team.hackathonId)) {
      targetHackathon = await Hackathon.findById(team.hackathonId);
    }

    const teamValidation = evaluateTeamValidity(team, targetHackathon);
    if (!teamValidation.isValid) {
      return res.status(400).json({
        error: `Team "${team.name}" is not valid yet: ${teamValidation.reasons.join(' ')}`,
        validation: teamValidation,
      });
    }

    const techArray = Array.isArray(techStack) 
      ? techStack 
      : (typeof techStack === 'string' ? techStack.split(',').map(s => s.trim()).filter(Boolean) : []);

    const newSubmission = new Submission({
      title: projectTitle,
      tagline: tagline || '',
      description: problem && solution ? `${problem}\n\nSolution: ${solution}` : (problem || solution || ''),
      problem: problem || '',
      solution: solution || '',
      techStack: techArray,
      frontendRepo: frontendRepo || '',
      backendRepo: backendRepo || '',
      liveUrl: liveUrl || '',
      videoUrl: videoLink || videoUrl || '',
      hackathonId: finalHackathonId,
      hackathonName: finalHackathonName,
      teamId: team._id,
      teamName: team.name || teamName || 'Team Project',
      submittedBy: effectiveUserId,
      submitterName,
      round: round || 'Round 1 - Vision Craft',
      status: 'Submitted'
    });

    const saved = await newSubmission.save();

    // Increment submissions count on hackathon if applicable
    if (finalHackathonId && /^[0-9a-fA-F]{24}$/.test(finalHackathonId)) {
      await Hackathon.findByIdAndUpdate(finalHackathonId, { $inc: { submissions: 1 } });
    }

    res.status(201).json({
      message: 'Project submitted successfully!',
      submission: saved
    });
  } catch (error) {
    console.error('Submission error:', error);
    res.status(500).json({ error: 'Failed to save submission' });
  }
});

// PATCH submission status (Admin / Judge)
router.patch('/:id/status', protect, authorize('admin', 'judge'), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    const { status } = req.body;
    const validStatuses = ['Submitted', 'Pending', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updated = await Submission.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update submission status' });
  }
});

// PATCH submission score (Judge / Admin Evaluation)
router.patch('/:id/score', protect, authorize('judge', 'admin'), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    const { scores, feedback, judgeName } = req.body;

    const innovation = Number(scores?.innovation ?? req.body.innovation ?? 0);
    const uiUx = Number(scores?.uiUx ?? req.body.uiUx ?? 0);
    const techStack = Number(scores?.techStack ?? req.body.techStack ?? 0);
    const feasibility = Number(scores?.feasibility ?? req.body.feasibility ?? 0);

    const dims = [innovation, uiUx, techStack, feasibility];
    if (dims.some((v) => !Number.isFinite(v) || v < 0 || v > 25)) {
      return res.status(400).json({ error: 'Each rubric score must be a number between 0 and 25.' });
    }

    const totalScore = innovation + uiUx + techStack + feasibility;

    const updated = await Submission.findByIdAndUpdate(
      req.params.id,
      {
        scores: { innovation, uiUx, techStack, feasibility, totalScore },
        feedback: feedback || '',
        judgedBy: req.user._id,
        judgedByName: req.user.fullName || judgeName || 'Judge',
        judgedAt: new Date(),
        status: 'Under Review'
      },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    res.json({ message: 'Evaluation submitted successfully', submission: updated });
  } catch (error) {
    console.error('Scoring error:', error);
    res.status(500).json({ error: 'Failed to score submission' });
  }
});

export default router;
