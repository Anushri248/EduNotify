import express from 'express';
import {
  getAds,
  createAd,
  updateAd,
  deleteAd,
  trackAdClick,
} from '../controllers/adController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/').get(protect, getAds).post(protect, admin, createAd);
router
  .route('/:id')
  .put(protect, admin, updateAd)
  .delete(protect, admin, deleteAd);
router.route('/:id/track-click').patch(trackAdClick);

export default router;
