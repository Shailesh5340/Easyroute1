const express = require('express');
const { body, validationResult } = require('express-validator');
const Dispute = require('../models/Dispute');
const Ride = require('../models/Ride');
const auth = require('../middleware/auth');

const router = express.Router();

// Create a dispute for a ride
router.post('/', [
  auth,
  body('rideId').notEmpty().withMessage('Ride ID is required'),
  body('reason').notEmpty().withMessage('Reason is required'),
  body('details').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rideId, reason, details } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    // User must be involved in the ride
    if (ride.passenger.toString() !== req.user.id && ride.driver?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const raisedBy = req.user.id;
    const against = ride.passenger.toString() === req.user.id ? ride.driver : ride.passenger;

    const dispute = await Dispute.create({ ride: rideId, raisedBy, against, reason, details });
    await dispute.populate('ride raisedBy against', 'firstName lastName email role');
    res.json(dispute);
  } catch (err) {
    console.error('Create dispute error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// List current user's disputes
router.get('/', auth, async (req, res) => {
  try {
    const disputes = await Dispute.find({ $or: [ { raisedBy: req.user.id }, { against: req.user.id } ] })
      .populate('ride raisedBy against', 'firstName lastName email role')
      .sort({ createdAt: -1 });
    res.json(disputes);
  } catch (err) {
    console.error('List disputes error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


