import mongoose from 'mongoose';

const tokenSchema = new mongoose.Schema(
  {
    tokenNumber: {
      type: Number,
      required: true,
    },
    queue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Queue',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    customerName: {
      type: String,
      required: [true, 'Please provide the customer name'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['waiting', 'called', 'serving', 'completed', 'skipped'],
      default: 'waiting',
    },
    counter: {
      type: String,
      default: 'Counter 1',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    calledAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index to quickly sort tokens by joinedAt for FIFO processing
tokenSchema.index({ queue: 1, status: 1, joinedAt: 1 });

const Token = mongoose.model('Token', tokenSchema);

export default Token;
