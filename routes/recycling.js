import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  createRecyclingPoint,
  getRecyclingPoints,
  updateRecyclingPoint,
  deleteRecyclingPoint
} from '../controllers/recyclingController.js';

const router = express.Router();

// Admin routes
router.post('/', authenticateToken, authorizeRoles('admin'), createRecyclingPoint);
router.put('/:id', authenticateToken, authorizeRoles('admin'), updateRecyclingPoint);
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteRecyclingPoint);

// Public routes (all authenticated users can view)
router.get('/', authenticateToken, getRecyclingPoints);

export default router;
