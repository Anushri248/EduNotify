import express from 'express';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  toggleBanStudent,
} from '../controllers/studentController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/').get(protect, admin, getStudents).post(protect, admin, createStudent);
router
  .route('/:id')
  .put(protect, admin, updateStudent)
  .delete(protect, admin, deleteStudent);
router.route('/:id/ban').patch(protect, admin, toggleBanStudent);

export default router;
