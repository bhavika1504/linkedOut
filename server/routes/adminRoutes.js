import express from 'express';
import { getAdminOverview, updateUserRole } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/overview', protect, authorize('admin'), getAdminOverview);
router.patch('/users/:id/role', protect, authorize('admin'), updateUserRole);

export default router;
