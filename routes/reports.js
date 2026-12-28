import express from 'express';
import multer from 'multer';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  createReport,
  getReports,
  getReportById,
  updateReportStatus,
  assignReport,
  getMyReports
} from '../controllers/reportController.js';

const router = express.Router();

// Configure multer for memory storage (we'll upload to Supabase)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Routes
router.post('/', authenticateToken, upload.single('photo'), createReport);
router.get('/', authenticateToken, getReports);
router.get('/my-reports', authenticateToken, getMyReports);
router.get('/:id', authenticateToken, getReportById);
router.patch('/:id/status', authenticateToken, authorizeRoles('collector', 'admin'), updateReportStatus);
router.patch('/:id/assign', authenticateToken, authorizeRoles('admin'), assignReport);

export default router;
