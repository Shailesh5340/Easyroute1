const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  passenger: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  ride: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ride',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  bookingTime: {
    type: Date,
    default: Date.now
  },
  scheduledPickupTime: {
    type: Date,
    required: true
  },
  actualPickupTime: Date,
  actualDropoffTime: Date,
  specialInstructions: String,
  cancellationReason: String,
  cancellationTime: Date,
  fare: {
    basePrice: Number,
    distanceCharge: Number,
    timeCharge: Number,
    total: Number
  },
  paymentDetails: {
    method: {
      type: String,
      enum: ['cash', 'card', 'wallet'],
      default: 'card'
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending'
    },
    transactionId: String
  }
}, {
  timestamps: true
});

// Indexes
bookingSchema.index({ passenger: 1, status: 1 });
bookingSchema.index({ driver: 1, status: 1 });
bookingSchema.index({ scheduledPickupTime: 1, status: 1 });

// Virtual for booking duration
bookingSchema.virtual('duration').get(function() {
  if (this.actualPickupTime && this.actualDropoffTime) {
    return (this.actualDropoffTime - this.actualPickupTime) / 1000 / 60; // minutes
  }
  return null;
});

// Method to check if booking is overdue
bookingSchema.methods.isOverdue = function() {
  if (this.status === 'confirmed' && this.scheduledPickupTime) {
    const now = new Date();
    const scheduledTime = new Date(this.scheduledPickupTime);
    return now > scheduledTime && !this.actualPickupTime;
  }
  return false;
};

module.exports = mongoose.model('Booking', bookingSchema);
