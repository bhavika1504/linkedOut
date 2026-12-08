import express from 'express';
import { getMyCareerTwin, updateMyCareerTwin, getCareerTwinByUserId } from '../controllers/careerTwinController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/me', protect, getMyCareerTwin);
router.put('/me', protect, updateMyCareerTwin);
router.get('/:userId', protect, getCareerTwinByUserId);

export default router;
