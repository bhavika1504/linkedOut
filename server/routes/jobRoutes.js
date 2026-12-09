import express from 'express';
import {
  getJobs,
  getJobCategories,
  getCompanies,
  getMyPostedJobs,
  getJobById,
  createJob,
  updateJob,
  toggleJobStatus
} from '../controllers/jobController.js';
import { protect, optionalProtect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/categories', optionalProtect, getJobCategories);
router.get('/companies', optionalProtect, getCompanies);
router.get('/recruiter/mine', protect, authorize('recruiter', 'admin'), getMyPostedJobs);

router.get('/', optionalProtect, getJobs);
router.get('/:id', optionalProtect, getJobById);
router.post('/', protect, authorize('recruiter', 'admin'), createJob);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateJob);
router.patch('/:id/toggle', protect, authorize('recruiter', 'admin'), toggleJobStatus);

export default router;
