import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  createSchedule,
  getSchedules,
  updateSchedule,
  deleteSchedule,
  getMySchedules
} from '../controllers/scheduleController.js';

const router = express.Router();

// Admin routes
router.post('/', authenticateToken, authorizeRoles('admin'), createSchedule);
router.put('/:id', authenticateToken, authorizeRoles('admin'), updateSchedule);
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteSchedule);

// Public routes (authenticated users can view)
router.get('/', authenticateToken, getSchedules);
router.get('/my-area', authenticateToken, getMySchedules);

export default router;
