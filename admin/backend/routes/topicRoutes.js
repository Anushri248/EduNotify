import express from 'express';
import {
  getTopics,
  createTopic,
  updateTopic,
  deleteTopic,
  toggleTopicStatus,
} from '../controllers/topicController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/').get(protect, getTopics).post(protect, admin, createTopic);
router
  .route('/:id')
  .put(protect, admin, updateTopic)
  .delete(protect, admin, deleteTopic);
router.route('/:id/toggle-status').patch(protect, admin, toggleTopicStatus);

export default router;
