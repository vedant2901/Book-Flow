import express from 'express';
import {
  joinQueue,
  getMyTokens,
  getQueueTokens,
  callNextToken,
  completeToken,
  skipToken
} from '../controllers/tokenController.js';
import { protect, adminOnly, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/join', optionalProtect, joinQueue);
router.get('/my-tokens', protect, getMyTokens);
router.get('/queue/:queueId', getQueueTokens);
router.post('/:tokenId/call', protect, adminOnly, callNextToken);
router.post('/:tokenId/complete', protect, adminOnly, completeToken);
router.post('/:tokenId/skip', protect, adminOnly, skipToken);

export default router;
