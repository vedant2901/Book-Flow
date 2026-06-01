import express from 'express';
import {
  getQueues,
  getQueueById,
  createQueue,
  updateQueueStatus,
  deleteQueue,
  getQueueAnalytics
} from '../controllers/queueController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getQueues);
router.get('/:id', getQueueById);
router.post('/', protect, adminOnly, createQueue);
router.put('/:id/status', protect, adminOnly, updateQueueStatus);
router.delete('/:id', protect, adminOnly, deleteQueue);
router.get('/:id/analytics', protect, adminOnly, getQueueAnalytics);

export default router;
