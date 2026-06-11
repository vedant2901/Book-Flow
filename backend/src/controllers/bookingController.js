import Booking from '../models/Booking.js';

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  try {
    const {
      category,
      placeName,
      placeId,
      serviceName,
      servicePrice,
      serviceDuration,
      timeSlot,
    } = req.body;

    // Validate required fields
    if (!category || !placeName || !placeId || !serviceName || !servicePrice || !serviceDuration || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    // Check if slot already booked for same place
    const existingBooking = await Booking.findOne({
      placeId,
      timeSlot,
      status: { $in: ['pending', 'confirmed'] },
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked. Please choose another slot.',
      });
    }

    const booking = await Booking.create({
      user: req.user._id,
      category,
      placeName,
      placeId,
      serviceName,
      servicePrice,
      serviceDuration,
      timeSlot,
    });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully!',
      data: booking,
    });
  } catch (error) {
    console.error('[Booking Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
    });
  }
};

// @desc    Get all bookings for logged-in user
// @route   GET /api/bookings/my-bookings
// @access  Private
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
    });
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Only owner can cancel
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking',
      });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking',
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
    });
  }
};

// @desc    Get all bookings (Admin only)
// @route   GET /api/bookings/all
// @access  Admin
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch all bookings',
    });
  }
};

// @desc    Check available slots for a place
// @route   GET /api/bookings/slots/:placeId
// @access  Private
export const getBookedSlots = async (req, res) => {
  try {
    const { placeId } = req.params;

    const bookings = await Booking.find({
      placeId,
      status: { $in: ['pending', 'confirmed'] },
    }).select('timeSlot');

    const bookedSlots = bookings.map(b => b.timeSlot);

    res.status(200).json({
      success: true,
      data: bookedSlots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booked slots',
    });
  }
};