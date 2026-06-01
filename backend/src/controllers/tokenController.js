import Token from '../models/Token.js';
import Queue from '../models/Queue.js';
import { notifyQueueUpdate } from '../config/socket.js';

// @desc    Join a queue (Generate Token)
// @route   POST /api/tokens/join
// @access  Public (Optional Auth)
export const joinQueue = async (req, res) => {
  const { queueId, customerName } = req.body;

  try {
    const queue = await Queue.findById(queueId);
    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found' });
    }

    if (queue.status === 'paused') {
      return res.status(400).json({ success: false, message: 'This queue is currently paused and not accepting new joins' });
    }

    let userId = null;
    let name = customerName;

    // If authenticated, prevent duplicate waiting tokens in the same queue
    if (req.user) {
      userId = req.user._id;
      name = req.user.name; // Use registered name

      const existingToken = await Token.findOne({
        queue: queueId,
        user: userId,
        status: { $in: ['waiting', 'called', 'serving'] }
      });

      if (existingToken) {
        return res.status(400).json({ 
          success: false, 
          message: 'You are already in this queue!', 
          data: existingToken 
        });
      }
    } else if (!name) {
      return res.status(400).json({ success: false, message: 'Please provide your name' });
    }

    // Get latest token number for today/general sequence
    const lastToken = await Token.findOne({ queue: queueId })
      .sort({ tokenNumber: -1 });
    
    const nextTokenNumber = lastToken ? lastToken.tokenNumber + 1 : 1;

    const token = await Token.create({
      tokenNumber: nextTokenNumber,
      queue: queueId,
      user: userId,
      customerName: name,
      status: 'waiting',
    });

    // Broadcast to room
    notifyQueueUpdate(queueId, 'token_joined', token);

    res.status(201).json({ success: true, data: token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's tokens
// @route   GET /api/tokens/my-tokens
// @access  Private
export const getMyTokens = async (req, res) => {
  try {
    const tokens = await Token.find({ user: req.user._id })
      .populate('queue')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: tokens });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get active/waiting tokens for a queue (ordered)
// @route   GET /api/tokens/queue/:queueId
// @access  Public
export const getQueueTokens = async (req, res) => {
  try {
    const tokens = await Token.find({ 
      queue: req.params.queueId,
      status: { $in: ['waiting', 'called'] }
    })
    .sort({ status: -1, joinedAt: 1 }); // called status first, then waiting by join time
    
    res.json({ success: true, data: tokens });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Call next token (Admin Only)
// @route   POST /api/tokens/:tokenId/call
// @access  Private/Admin
export const callNextToken = async (req, res) => {
  const { counter } = req.body;

  try {
    const token = await Token.findById(req.params.tokenId).populate('queue');
    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Verify queue ownership
    if (token.queue.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to manage this queue' });
    }

    // First, complete any token currently in 'called' state on the same counter to keep things clean,
    // or just set this one to called.
    token.status = 'called';
    token.calledAt = new Date();
    token.counter = counter || 'Counter 1';
    await token.save();

    // Broadcast to room
    notifyQueueUpdate(token.queue._id.toString(), 'token_called', token);

    res.json({ success: true, data: token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Complete token service (Admin Only)
// @route   POST /api/tokens/:tokenId/complete
// @access  Private/Admin
export const completeToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.tokenId).populate('queue');
    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Verify queue ownership
    if (token.queue.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to manage this queue' });
    }

    token.status = 'completed';
    token.completedAt = new Date();
    await token.save();

    // Recalculate average service time for the queue based on actual duration (in minutes)
    if (token.calledAt) {
      const durationMin = (token.completedAt - token.calledAt) / 1000 / 60;
      const queue = await Queue.findById(token.queue._id);
      
      // Update rolling average: 80% weight on old time, 20% on new duration
      const oldTime = queue.averageServiceTime || 10;
      queue.averageServiceTime = Math.max(1, Math.round((oldTime * 0.8 + durationMin * 0.2) * 10) / 10);
      await queue.save();
    }

    // Broadcast to room
    notifyQueueUpdate(token.queue._id.toString(), 'token_completed', token);

    res.json({ success: true, data: token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Skip/Absent token (Admin Only)
// @route   POST /api/tokens/:tokenId/skip
// @access  Private/Admin
export const skipToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.tokenId).populate('queue');
    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Verify queue ownership
    if (token.queue.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to manage this queue' });
    }

    token.status = 'skipped';
    await token.save();

    // Broadcast to room
    notifyQueueUpdate(token.queue._id.toString(), 'token_skipped', token);

    res.json({ success: true, data: token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
