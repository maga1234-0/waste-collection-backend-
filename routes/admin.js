import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  getUsers,
  updateUserStatus,
  getAnalytics,
  getCollectors
} from '../controllers/adminController.js';

const router = express.Router();

// All routes require admin role
router.use(authenticateToken, authorizeRoles('admin'));

router.get('/users', getUsers);
router.get('/collectors', getCollectors);
router.patch('/users/:id/status', updateUserStatus);
router.get('/analytics', getAnalytics);

export default router;
