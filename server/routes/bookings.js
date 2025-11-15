const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Ride = require('../models/Ride');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', [
  auth,
  body('rideId').notEmpty().withMessage('Ride ID is required'),
  body('scheduledPickupTime').isISO8601().withMessage('Scheduled pickup time must be a valid date'),
  body('specialInstructions').optional().isString().withMessage('Special instructions must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rideId, scheduledPickupTime, specialInstructions } = req.body;

    // Check if ride exists and is available
    const ride = await Ride.findById(rideId);
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (ride.status !== 'pending') {
      return res.status(400).json({ message: 'Ride is not available for booking' });
    }

    // Check if user is the passenger
    if (ride.passenger.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Create booking
    const booking = new Booking({
      passenger: req.user.id,
      ride: rideId,
      scheduledPickupTime,
      specialInstructions
    });

    await booking.save();

    // Populate related data
    await booking.populate('passenger', 'firstName lastName email phone');
    await booking.populate('ride');

    res.json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};

    if (req.user.role === 'passenger') {
      query.passenger = req.user.id;
    } else if (req.user.role === 'driver') {
      query.driver = req.user.id;
    }

    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('passenger', 'firstName lastName email phone')
      .populate('driver', 'firstName lastName email phone vehicle')
      .populate('ride')
      .sort({ scheduledPickupTime: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get booking by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('passenger', 'firstName lastName email phone')
      .populate('driver', 'firstName lastName email phone vehicle')
      .populate('ride');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized to view this booking
    if (booking.passenger.toString() !== req.user.id && 
        (!booking.driver || booking.driver.toString() !== req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/bookings/:id/confirm
// @desc    Confirm a booking (driver only)
// @access  Private (Drivers only)
router.put('/:id/confirm', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied. Drivers only.' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Booking cannot be confirmed' });
    }

    // Update booking status
    booking.status = 'confirmed';
    booking.driver = req.user.id;
    await booking.save();

    // Update ride status
    await Ride.findByIdAndUpdate(booking.ride, {
      status: 'accepted',
      driver: req.user.id
    });

    // Populate related data
    await booking.populate('passenger', 'firstName lastName email phone');
    await booking.populate('driver', 'firstName lastName email phone vehicle');
    await booking.populate('ride');

    res.json(booking);
  } catch (error) {
    console.error('Confirm booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/bookings/:id/status
// @desc    Update booking status
// @access  Private
router.put('/:id/status', [
  auth,
  body('status').isIn(['cancelled', 'completed']).withMessage('Invalid status'),
  body('cancellationReason').optional().isString().withMessage('Cancellation reason must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, cancellationReason, actualPickupTime, actualDropoffTime } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized to update this booking
    if (booking.passenger.toString() !== req.user.id && 
        (!booking.driver || booking.driver.toString() !== req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    booking.status = status;
    if (cancellationReason) {
      booking.cancellationReason = cancellationReason;
      booking.cancellationTime = new Date();
    }
    if (actualPickupTime) booking.actualPickupTime = actualPickupTime;
    if (actualDropoffTime) booking.actualDropoffTime = actualDropoffTime;

    await booking.save();

    // If cancelled, also update ride status
    if (status === 'cancelled') {
      await Ride.findByIdAndUpdate(booking.ride, { status: 'cancelled' });
    }

    // Populate related data
    await booking.populate('passenger', 'firstName lastName email phone');
    await booking.populate('driver', 'firstName lastName email phone vehicle');
    await booking.populate('ride');

    res.json(booking);
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/bookings/:id
// @desc    Cancel a booking
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized to cancel this booking
    if (booking.passenger.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot cancel confirmed booking' });
    }

    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
