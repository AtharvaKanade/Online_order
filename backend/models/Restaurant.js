const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Restaurant name is required'],
    trim: true,
    maxlength: [100, 'Restaurant name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Restaurant description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Restaurant must have an owner']
  },
  address: {
    street: {
      type: String,
      required: [true, 'Street address is required']
    },
    city: {
      type: String,
      required: [true, 'City is required']
    },
    state: {
      type: String,
      required: [true, 'State is required']
    },
    zipCode: {
      type: String,
      required: [true, 'ZIP code is required']
    },
    country: {
      type: String,
      default: 'USA'
    }
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  cuisine: [{
    type: String,
    enum: [
      'American', 'Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian',
      'Thai', 'French', 'Mediterranean', 'Fast Food', 'Pizza', 'Seafood',
      'Vegetarian', 'Vegan', 'Desserts', 'Other'
    ]
  }],
  priceRange: {
    type: String,
    enum: ['$', '$$', '$$$', '$$$$'],
    default: '$$'
  },
  operatingHours: {
    monday: { open: String, close: String, closed: { type: Boolean, default: false } },
    tuesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    wednesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    thursday: { open: String, close: String, closed: { type: Boolean, default: false } },
    friday: { open: String, close: String, closed: { type: Boolean, default: false } },
    saturday: { open: String, close: String, closed: { type: Boolean, default: false } },
    sunday: { open: String, close: String, closed: { type: Boolean, default: false } }
  },
  image: {
    type: String,
    default: null
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  deliveryFee: {
    type: Number,
    min: 0,
    default: 2.99
  },
  minimumOrder: {
    type: Number,
    min: 0,
    default: 10.00
  },
  estimatedDeliveryTime: {
    type: Number, // in minutes
    min: 5,
    max: 120,
    default: 30
  },
  menu: [{
    category: {
      type: String,
      required: true
    },
    items: [{
      name: {
        type: String,
        required: true
      },
      description: String,
      price: {
        type: Number,
        required: true,
        min: 0
      },
      image: String,
      isAvailable: {
        type: Boolean,
        default: true
      },
      isVegetarian: {
        type: Boolean,
        default: false
      },
      isVegan: {
        type: Boolean,
        default: false
      },
      allergens: [String],
      preparationTime: {
        type: Number, // in minutes
        default: 10
      }
    }]
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
restaurantSchema.index({ owner: 1 });
restaurantSchema.index({ cuisine: 1 });
restaurantSchema.index({ 'address.city': 1 });
restaurantSchema.index({ rating: -1 });
restaurantSchema.index({ name: 'text', description: 'text' }); // Text search

// Virtual for average rating calculation
restaurantSchema.virtual('averageRating').get(function() {
  return this.rating || 0;
});

// Ensure owner can only have one restaurant (optional business rule)
restaurantSchema.index({ owner: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
