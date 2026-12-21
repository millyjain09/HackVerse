import express from 'express';
import mongoose from 'mongoose';
import Announcement from '../models/Announcement.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = express.Router();

// GET all announcements
router.get('/', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    const formatted = announcements.map(a => ({
      id: a._id.toString(),
      _id: a._id,
      title: a.title,
      body: a.body,
      audience: a.audience,
      hackathon: a.hackathon,
      hackathonId: a.hackathonId,
      status: a.status,
      publishedOn: a.publishedOn ? a.publishedOn.toISOString() : null,
      createdAt: a.createdAt
    }));
    res.json(formatted);
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

// POST new announcement (Admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { title, body, audience, hackathon, hackathonId, status } = req.body;
    if (!title || !body) {
      return res.status(400).json({ error: 'Title and body are required' });
    }

    const normalizedAudience = audience === 'Judges Only' ? 'Judges' : (audience || 'All Participants');
    const isPublished = status === 'Published';
    const newAnnouncement = new Announcement({
      title,
      body,
      audience: normalizedAudience,
      hackathon: hackathon || 'General',
      hackathonId: hackathonId || '',
      status: status || 'Draft',
      publishedOn: isPublished ? new Date() : null
    });

    const saved = await newAnnouncement.save();
    res.status(201).json({
      id: saved._id.toString(),
      _id: saved._id,
      title: saved.title,
      body: saved.body,
      audience: saved.audience,
      hackathon: saved.hackathon,
      hackathonId: saved.hackathonId,
      status: saved.status,
      publishedOn: saved.publishedOn ? saved.publishedOn.toISOString() : null,
      createdAt: saved.createdAt
    });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(400).json({ error: error.message || 'Failed to create announcement' });
  }
});

// PATCH publish announcement (Admin only)
router.patch('/:id/publish', protect, authorize('admin'), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Announcement not found' });
    }
    const updated = await Announcement.findByIdAndUpdate(
      req.params.id,
      { status: 'Published', publishedOn: new Date() },
      { returnDocument: 'after' }
    );
    if (!updated) return res.status(404).json({ error: 'Announcement not found' });
    res.json({
      id: updated._id.toString(),
      _id: updated._id,
      status: 'Published',
      publishedOn: updated.publishedOn.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to publish announcement' });
  }
});

// DELETE announcement (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Announcement not found' });
    }
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Announcement not found' });
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

export default router;
