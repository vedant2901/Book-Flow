import express from 'express';
import {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
  getBookedSlots,
} from '../controllers/bookingController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// User routes
router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getMyBookings);
router.put('/:id/cancel', protect, cancelBooking);
router.get('/slots/:placeId', protect, getBookedSlots);

// Admin routes
router.get('/all', protect, adminOnly, getAllBookings);

export default router;