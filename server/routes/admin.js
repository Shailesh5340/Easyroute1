const express = require('express');
const User = require('../models/User');
const Ride = require('../models/Ride');
const Booking = require('../models/Booking');
const Dispute = require('../models/Dispute');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/roles');

const router = express.Router();

// Guard: admin only
router.use(auth, requireRole('admin'));

// Metrics summary
router.get('/metrics/summary', async (req, res) => {
  try {
    const [usersCount, driversCount, passengersCount, totalRides, cancelledRides, completedRides] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'driver' }),
      User.countDocuments({ role: 'passenger' }),
      Ride.countDocuments({}),
      Ride.countDocuments({ status: 'cancelled' }),
      Ride.countDocuments({ status: 'completed' })
    ]);

    // Revenue: naive sum of completed ride price
    const revenueAgg = await Ride.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } }
    ]);
    const revenue = revenueAgg[0]?.total || 0;

    res.json({
      usersCount,
      driversCount,
      passengersCount,
      totalRides,
      completedRides,
      cancelledRides,
      revenue
    });
  } catch (err) {
    console.error('Admin metrics error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DAU/MAU simple approximation based on updatedAt timestamps
router.get('/metrics/engagement', async (req, res) => {
  try {
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [dau, mau] = await Promise.all([
      User.countDocuments({ updatedAt: { $gte: dayAgo } }),
      User.countDocuments({ updatedAt: { $gte: monthAgo } })
    ]);

    res.json({ dau, mau });
  } catch (err) {
    console.error('Admin engagement error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Users list (paginated)
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      User.find({}).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments({})
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Admin users error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Rides list (paginated)
router.get('/rides', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Ride.find({}).populate('passenger driver', 'firstName lastName email role').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Ride.countDocuments({})
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Admin rides error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Disputes CRUD (basic)
router.get('/disputes', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Dispute.find({}).populate('ride raisedBy against', 'firstName lastName email role').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Dispute.countDocuments({})
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Admin disputes error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/disputes/:id', async (req, res) => {
  try {
    const update = req.body || {};
    if (update.status === 'resolved') {
      update['resolution.resolvedBy'] = req.user.id;
      update['resolution.resolvedAt'] = new Date();
    }
    const dispute = await Dispute.findByIdAndUpdate(req.params.id, { $set: update }, { new: true })
      .populate('ride raisedBy against', 'firstName lastName email role');
    if (!dispute) return res.status(404).json({ message: 'Dispute not found' });
    res.json(dispute);
  } catch (err) {
    console.error('Admin update dispute error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


