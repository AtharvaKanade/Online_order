const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Order must have a customer']
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: [true, 'Order must be associated with a restaurant']
  },
  items: [{
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant.menu',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    specialInstructions: String
  }],
  status: {
    type: String,
    enum: [
      'pending',      // Order placed, waiting for restaurant confirmation
      'confirmed',    // Restaurant confirmed the order
      'preparing',    // Restaurant is preparing the order
      'ready',        // Order is ready for pickup/delivery
      'out_for_delivery', // Order is out for delivery
      'delivered',    // Order has been delivered
      'cancelled'     // Order was cancelled
    ],
    default: 'pending'
  },
  orderType: {
    type: String,
    enum: ['delivery', 'pickup'],
    required: [true, 'Order type must be specified']
  },
  deliveryAddress: {
    street: {
      type: String,
      required: function() {
        return this.orderType === 'delivery';
      }
    },
    city: {
      type: String,
      required: function() {
        return this.orderType === 'delivery';
      }
    },
    state: {
      type: String,
      required: function() {
        return this.orderType === 'delivery';
      }
    },
    zipCode: {
      type: String,
      required: function() {
        return this.orderType === 'delivery';
      }
    },
    instructions: String
  },
  contactInfo: {
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true,
      match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
    }
  },
  pricing: {
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    tax: {
      type: Number,
      required: true,
      min: 0
    },
    deliveryFee: {
      type: Number,
      required: true,
      min: 0
    },
    tip: {
      type: Number,
      default: 0,
      min: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    }
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'digital_wallet'],
    required: [true, 'Payment method must be specified']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  estimatedDeliveryTime: {
    type: Date
  },
  actualDeliveryTime: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  statusHistory: [{
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ restaurant: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'deliveryAddress.city': 1 });

// Virtual for order age
orderSchema.virtual('orderAge').get(function() {
  return Date.now() - this.createdAt;
});

// Pre-save middleware to calculate totals and set estimated delivery time
orderSchema.pre('save', function(next) {
  // Calculate subtotal
  this.pricing.subtotal = this.items.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);

  // Set estimated delivery time (restaurant's estimated time + current time)
  if (this.orderType === 'delivery' && this.isNew) {
    // This would typically come from the restaurant's estimated delivery time
    // For now, we'll set it to 30 minutes from now
    this.estimatedDeliveryTime = new Date(Date.now() + 30 * 60 * 1000);
  }

  // Add initial status to history if it's a new order
  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
      updatedBy: this.customer,
      notes: 'Order placed'
    });
  }

  next();
});

// Method to update order status
orderSchema.methods.updateStatus = function(newStatus, updatedBy, notes = '') {
  const oldStatus = this.status;
  this.status = newStatus;

  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    updatedBy: updatedBy,
    notes: notes || `Status changed from ${oldStatus} to ${newStatus}`
  });

  // Set actual delivery time when status becomes 'delivered'
  if (newStatus === 'delivered' && this.orderType === 'delivery') {
    this.actualDeliveryTime = new Date();
  }

  return this.save();
};

// Method to calculate total
orderSchema.methods.calculateTotal = function() {
  const subtotal = this.pricing.subtotal;
  const tax = subtotal * 0.0875; // 8.75% tax rate (example)
  const deliveryFee = this.orderType === 'delivery' ? this.restaurant.deliveryFee || 2.99 : 0;

  return {
    subtotal: subtotal,
    tax: tax,
    deliveryFee: deliveryFee,
    tip: this.pricing.tip || 0,
    total: subtotal + tax + deliveryFee + (this.pricing.tip || 0)
  };
};

module.exports = mongoose.model('Order', orderSchema);
