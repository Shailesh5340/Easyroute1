const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  passenger: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  pickup: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  destination: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  distance: {
    type: Number,
    min: 0
  },
  duration: {
    type: Number,
    min: 0
  },
  scheduledTime: {
    type: Date
  },
  actualPickupTime: {
    type: Date
  },
  actualDropoffTime: {
    type: Date
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'wallet'],
    default: 'card'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  rating: {
    passengerRating: {
      type: Number,
      min: 1,
      max: 5
    },
    driverRating: {
      type: Number,
      min: 1,
      max: 5
    },
    passengerComment: String,
    driverComment: String
  },
  cancellationReason: String,
  specialRequests: String
}, {
  timestamps: true
});

// Indexes for efficient queries
rideSchema.index({ passenger: 1, status: 1 });
rideSchema.index({ driver: 1, status: 1 });
rideSchema.index({ status: 1, createdAt: -1 });
rideSchema.index({ 
  'pickup.coordinates': '2dsphere',
  'destination.coordinates': '2dsphere'
});

// Virtual for total fare calculation
rideSchema.virtual('totalFare').get(function() {
  return this.price + (this.distance * 0.5); // Base price + distance multiplier
});

// Method to calculate estimated arrival time
rideSchema.methods.getEstimatedArrival = function() {
  if (this.status === 'in-progress' && this.actualPickupTime) {
    const pickupTime = new Date(this.actualPickupTime);
    return new Date(pickupTime.getTime() + (this.duration * 60000)); // duration in minutes
  }
  return null;
};

module.exports = mongoose.model('Ride', rideSchema);
