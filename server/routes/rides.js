const express = require('express');
const { body, validationResult } = require('express-validator');
const Ride = require('../models/Ride');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/rides
// @desc    Create a new ride request
// @access  Private
router.post('/', [
  auth,
  body('pickup.address').notEmpty().withMessage('Pickup address is required'),
  body('pickup.coordinates').isArray({ min: 2, max: 2 }).withMessage('Pickup coordinates are required'),
  body('destination.address').notEmpty().withMessage('Destination address is required'),
  body('destination.coordinates').isArray({ min: 2, max: 2 }).withMessage('Destination coordinates are required'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('scheduledTime').optional().isISO8601().withMessage('Scheduled time must be a valid date')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { pickup, destination, price, scheduledTime, specialRequests } = req.body;

    // Create new ride
    const ride = new Ride({
      passenger: req.user.id,
      pickup,
      destination,
      price,
      scheduledTime,
      specialRequests
    });

    await ride.save();

    // Populate passenger details
    await ride.populate('passenger', 'firstName lastName email phone');

    res.json(ride);
  } catch (error) {
    console.error('Create ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/rides
// @desc    Get rides based on user role and filters
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, role } = req.query;
    let query = {};

    if (req.user.role === 'passenger') {
      query.passenger = req.user.id;
    } else if (req.user.role === 'driver') {
      query.driver = req.user.id;
    }

    if (status) {
      query.status = status;
    }

    const rides = await Ride.find(query)
      .populate('passenger', 'firstName lastName email phone')
      .populate('driver', 'firstName lastName email phone vehicle')
      .sort({ createdAt: -1 });

    res.json(rides);
  } catch (error) {
    console.error('Get rides error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/rides/available
// @desc    Get available rides for drivers
// @access  Private (Drivers only)
router.get('/available', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied. Drivers only.' });
    }

    const { latitude, longitude, radius = 10 } = req.query; // radius in km

    let query = {
      status: 'pending',
      driver: { $exists: false }
    };

    // If location is provided, filter by distance
    if (latitude && longitude) {
      query['pickup.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      };
    }

    const rides = await Ride.find(query)
      .populate('passenger', 'firstName lastName rating')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(rides);
  } catch (error) {
    console.error('Get available rides error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/rides/:id/accept
// @desc    Accept a ride (driver only)
// @access  Private (Drivers only)
router.put('/:id/accept', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied. Drivers only.' });
    }

    const ride = await Ride.findById(req.params.id);
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (ride.status !== 'pending') {
      return res.status(400).json({ message: 'Ride is not available' });
    }

    ride.driver = req.user.id;
    ride.status = 'accepted';
    await ride.save();

    // Populate driver details
    await ride.populate('driver', 'firstName lastName email phone vehicle');

    res.json(ride);
  } catch (error) {
    console.error('Accept ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/rides/:id/status
// @desc    Update ride status
// @access  Private
router.put('/:id/status', [
  auth,
  body('status').isIn(['in-progress', 'completed', 'cancelled']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, actualPickupTime, actualDropoffTime } = req.body;
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // Check if user is authorized to update this ride
    if (ride.passenger.toString() !== req.user.id && ride.driver?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    ride.status = status;
    if (actualPickupTime) ride.actualPickupTime = actualPickupTime;
    if (actualDropoffTime) ride.actualDropoffTime = actualDropoffTime;

    await ride.save();

    // Populate user details
    await ride.populate('passenger', 'firstName lastName email phone');
    await ride.populate('driver', 'firstName lastName email phone vehicle');

    res.json(ride);
  } catch (error) {
    console.error('Update ride status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/rides/:id
// @desc    Get ride by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('passenger', 'firstName lastName email phone')
      .populate('driver', 'firstName lastName email phone vehicle');

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // Check if user is authorized to view this ride
    if (ride.passenger.toString() !== req.user.id && ride.driver?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(ride);
  } catch (error) {
    console.error('Get ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
