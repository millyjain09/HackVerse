import express from 'express';
import { 
  getHackathons, 
  getHackathonById,
  createHackathon, 
  updateHackathon,
  deleteHackathon 
} from '../controllers/hackathonController.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = express.Router();

// GET all hackathons (public)
router.get('/', getHackathons);

// GET a single hackathon by ID (public)
router.get('/:id', getHackathonById);

// POST (Create) a new hackathon (Admin only)
router.post('/', protect, authorize('admin'), createHackathon);

// PUT (Update) an existing hackathon by ID (Admin only)
router.put('/:id', protect, authorize('admin'), updateHackathon);

// DELETE a hackathon by ID (Admin only)
router.delete('/:id', protect, authorize('admin'), deleteHackathon);

export default router;