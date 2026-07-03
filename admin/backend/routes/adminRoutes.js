import express from 'express';
import {
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/auth.js';

// We might want to create a superAdmin middleware later for strict access control
// For now, using the standard admin middleware

const router = express.Router();

router.route('/').get(protect, admin, getAdmins).post(protect, admin, createAdmin);
router
  .route('/:id')
  .put(protect, admin, updateAdmin)
  .delete(protect, admin, deleteAdmin);

export default router;
