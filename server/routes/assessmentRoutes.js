import express from 'express';
import {
  getAssessments,
  getAssessmentForQuiz,
  submitAssessment,
  getMyAssessmentResults,
  getGlobalLeaderboard
} from '../controllers/assessmentController.js';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/leaderboard', optionalProtect, getGlobalLeaderboard);
router.get('/results/me', protect, getMyAssessmentResults);
router.get('/', optionalProtect, getAssessments);
router.get('/:id', protect, getAssessmentForQuiz);
router.post('/:id/submit', protect, submitAssessment);

export default router;
