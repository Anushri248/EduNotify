import express from 'express';
import {
  getEligibleStudents,
  sendEmailNotification,
  getEmailHistory,
  getEmailStats,
  getEmailDetails,
  deleteEmailNotification
} from '../controllers/emailController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/stats').get(protect, admin, getEmailStats);
router.route('/eligible').get(protect, admin, getEligibleStudents);
router.route('/history').get(protect, admin, getEmailHistory);
router.route('/send').post(protect, admin, sendEmailNotification);
router.route('/:id/details').get(protect, admin, getEmailDetails);
router.route('/:id').delete(protect, admin, deleteEmailNotification);

export default router;
