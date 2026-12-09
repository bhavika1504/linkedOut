import express from 'express';
import { generateResumeSummary } from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/resume-summary', protect, authorize('student'), generateResumeSummary);
export default router;
