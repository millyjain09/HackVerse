import express from 'express';
import { handleRegistration, sendOtp } from '../controllers/registrationcontroller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/send-otp', protect, sendOtp);
router.post('/register', protect, handleRegistration);

export default router;
