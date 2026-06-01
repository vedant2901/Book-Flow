import mongoose from 'mongoose';

const queueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a queue name'],
      trim: true,
      maxlength: [100, 'Queue name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Queue description cannot exceed 500 characters'],
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused'],
      default: 'active',
    },
    averageServiceTime: {
      type: Number,
      default: 10, // in minutes
    },
  },
  {
    timestamps: true,
  }
);

const Queue = mongoose.model('Queue', queueSchema);

export default Queue;
