import express from 'express';
import {
  getDashboardData,
  getTopics,
  getTopicById,
  getSubjects,
  getProfile,
  markTopicComplete,
} from '../controllers/studentPortalController.js';
import { studentProtect } from '../middleware/auth.js';

const router = express.Router();

router.use(studentProtect);

router.get('/dashboard', getDashboardData);
router.get('/topics', getTopics);
router.get('/topics/:id', getTopicById);
router.post('/topics/:id/complete', markTopicComplete);
router.get('/subjects', getSubjects);
router.get('/profile', getProfile);

export default router;
