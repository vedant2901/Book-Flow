import Queue from '../models/Queue.js';
import Token from '../models/Token.js';
import { notifyQueueUpdate } from '../config/socket.js';

// @desc    Get all queues
// @route   GET /api/queues
// @access  Public
export const getQueues = async (req, res) => {
  try {
    const queues = await Queue.find().populate('admin', 'name email');
    res.json({ success: true, data: queues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get queue by ID
// @route   GET /api/queues/:id
// @access  Public
export const getQueueById = async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id).populate('admin', 'name email');
    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found' });
    }
    
    // Get basic stats to return along with metadata
    const waitingCount = await Token.countDocuments({ queue: queue._id, status: 'waiting' });
    const activeToken = await Token.findOne({ queue: queue._id, status: 'called' })
      .sort({ calledAt: -1 });

    res.json({ 
      success: true, 
      data: {
        ...queue.toObject(),
        waitingCount,
        activeTokenNumber: activeToken ? activeToken.tokenNumber : null,
        activeTokenCustomer: activeToken ? activeToken.customerName : null
      } 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new queue
// @route   POST /api/queues
// @access  Private/Admin
export const createQueue = async (req, res) => {
  const { name, description, averageServiceTime } = req.body;

  try {
    const queue = await Queue.create({
      name,
      description,
      averageServiceTime: averageServiceTime || 10,
      admin: req.user._id,
    });

    res.status(201).json({ success: true, data: queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update queue status (Pause/Resume)
// @route   PUT /api/queues/:id/status
// @access  Private/Admin
export const updateQueueStatus = async (req, res) => {
  const { status } = req.body;

  if (!['active', 'paused'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  try {
    const queue = await Queue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found' });
    }

    // Verify ownership
    if (queue.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to manage this queue' });
    }

    queue.status = status;
    await queue.save();

    // Notify queue room of status change
    notifyQueueUpdate(queue._id.toString(), 'queue_status_changed', queue);

    res.json({ success: true, data: queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete queue
// @route   DELETE /api/queues/:id
// @access  Private/Admin
export const deleteQueue = async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found' });
    }

    // Verify ownership
    if (queue.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this queue' });
    }

    // Remove all associated tokens
    await Token.deleteMany({ queue: queue._id });
    await queue.deleteOne();

    res.json({ success: true, message: 'Queue and associated tokens deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get queue analytics
// @route   GET /api/queues/:id/analytics
// @access  Private/Admin
export const getQueueAnalytics = async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id);
    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found' });
    }

    if (queue.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const totalCount = await Token.countDocuments({ queue: queue._id });
    const waitingCount = await Token.countDocuments({ queue: queue._id, status: 'waiting' });
    const completedCount = await Token.countDocuments({ queue: queue._id, status: 'completed' });
    const skippedCount = await Token.countDocuments({ queue: queue._id, status: 'skipped' });

    // Aggregate wait time and service time
    const completedTokens = await Token.find({ queue: queue._id, status: 'completed' });

    let avgWaitTime = 0; // in minutes
    let avgServiceTime = 0; // in minutes

    if (completedTokens.length > 0) {
      let totalWait = 0;
      let totalService = 0;

      completedTokens.forEach(t => {
        if (t.calledAt && t.joinedAt) {
          totalWait += (t.calledAt - t.joinedAt) / 1000 / 60; // to minutes
        }
        if (t.completedAt && t.calledAt) {
          totalService += (t.completedAt - t.calledAt) / 1000 / 60; // to minutes
        }
      });

      avgWaitTime = Math.round(totalWait / completedTokens.length * 10) / 10;
      avgServiceTime = Math.round(totalService / completedTokens.length * 10) / 10;
    }

    res.json({
      success: true,
      data: {
        totalTokens: totalCount,
        waitingTokens: waitingCount,
        completedTokens: completedCount,
        skippedTokens: skippedCount,
        avgWaitTime,
        avgServiceTime,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
