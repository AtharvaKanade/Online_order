const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { isValidObjectId } = require('mongoose');
const Restaurant = require('../models/Restaurant');
const { authenticate, authorize, restaurantOwner } = require('../middleware/auth');
const { dummyRestaurants } = require('../utils/seedData');

const router = express.Router();

/**
 * @route   GET /api/restaurants
 * @desc    Get all restaurants with filtering and pagination
 * @access  Public
 */
router.get('/', [
  // Optional query parameters with validation
  body('cuisine').optional().isIn([
    'American', 'Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian',
    'Thai', 'French', 'Mediterranean', 'Fast Food', 'Pizza', 'Seafood',
    'Vegetarian', 'Vegan', 'Desserts', 'Other'
  ]),
  body('priceRange').optional().isIn(['$', '$$', '$$$', '$$$$']),
  body('rating').optional().isNumeric(),
  body('city').optional().trim(),
  body('limit').optional().isInt({ min: 1, max: 50 }),
  body('skip').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      cuisine,
      priceRange,
      rating,
      city,
      limit = 10,
      skip = 0
    } = req.query;

    // Build filter object
    let filter = { isActive: true };

    if (cuisine) filter.cuisine = cuisine;
    if (priceRange) filter.priceRange = priceRange;
    if (rating) filter.rating = { $gte: parseFloat(rating) };
    if (city) filter['address.city'] = { $regex: city, $options: 'i' };

    // Check if we have real restaurants in the database
    const realRestaurantCount = await Restaurant.countDocuments({});

    let restaurants, total;

    if (realRestaurantCount === 0) {
      // Return dummy data for development
      restaurants = dummyRestaurants;

      // Apply filtering to dummy data
      if (cuisine) {
        restaurants = restaurants.filter(r => r.cuisine.includes(cuisine));
      }
      if (priceRange) {
        restaurants = restaurants.filter(r => r.priceRange === priceRange);
      }
      if (rating) {
        restaurants = restaurants.filter(r => r.rating >= parseFloat(rating));
      }
      if (city) {
        restaurants = restaurants.filter(r =>
          r.address.city.toLowerCase().includes(city.toLowerCase())
        );
      }

      // Sort and paginate dummy data
      restaurants = restaurants
        .sort((a, b) => b.rating - a.rating)
        .slice(parseInt(skip), parseInt(skip) + parseInt(limit));

      total = dummyRestaurants.length;
    } else {
      // Build query with population for real restaurants
      const realRestaurants = await Restaurant.find(filter)
        .sort({ rating: -1, createdAt: -1 })
        .limit(parseInt(limit))
        .skip(parseInt(skip));

      // Safely populate owner details for each restaurant
      restaurants = await Promise.all(
        realRestaurants.map(async (restaurant) => {
          if (restaurant.owner) {
            try {
              return await Restaurant.findById(restaurant._id).populate('owner', 'name email');
            } catch (error) {
              console.log('Owner population failed for restaurant:', restaurant._id, error.message);
              return restaurant;
            }
          }
          return restaurant;
        })
      );

      // Get total count for pagination
      total = await Restaurant.countDocuments(filter);
    }

    res.json({
      success: true,
      data: {
        restaurants,
        pagination: {
          total,
          limit: parseInt(limit),
          skip: parseInt(skip),
          hasMore: (parseInt(skip) + parseInt(limit)) < total
        }
      }
    });

  } catch (error) {
    console.error('Get restaurants error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching restaurants'
    });
  }
});

/**
 * @route   GET /api/restaurants/search
 * @desc    Search restaurants by name or description
 * @access  Public
 */
router.get('/search', [
  body('q').trim().isLength({ min: 1 }).withMessage('Search query is required'),
  body('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { q, limit = 10 } = req.query;

    const restaurants = await Restaurant.find(
      {
        $and: [
          { isActive: true },
          {
            $or: [
              { name: { $regex: q, $options: 'i' } },
              { description: { $regex: q, $options: 'i' } }
            ]
          }
        ]
      }
    )
    .populate('owner', 'name email')
    .sort({ rating: -1 })
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: { restaurants }
    });

  } catch (error) {
    console.error('Search restaurants error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching restaurants'
    });
  }
});

/**
 * @route   GET /api/restaurants/:id
 * @desc    Get restaurant by ID
 * @access  Public
 */
router.get('/:id', [
  param('id').isLength({ min: 1 }).withMessage('Restaurant ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { id } = req.params;

    // Only query MongoDB if the id is a valid ObjectId
    let restaurant = null;
    if (isValidObjectId(id)) {
      restaurant = await Restaurant.findById(id).populate('owner', 'name email phone');
    }

    // If no real restaurant found, check dummy data (supports slug IDs)
    if (!restaurant) {
      const dummyRestaurant = dummyRestaurants.find(r => r._id === id);
      if (dummyRestaurant) {
        restaurant = {
          ...dummyRestaurant,
          owner: dummyRestaurant.owner || { name: 'Demo Owner', email: 'demo@restaurant.com' }
        };
      } else {
        return res.status(404).json({
          success: false,
          message: 'Restaurant not found'
        });
      }
    }

    // isActive guard (allow if admin)
    if (restaurant.isActive === false && (!req.user || req.user.role !== 'admin')) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    return res.json({
      success: true,
      data: { restaurant }
    });

  } catch (error) {
    console.error('Get restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching restaurant'
    });
  }
});

/**
 * @route   POST /api/restaurants
 * @desc    Create a new restaurant
 * @access  Private (Restaurant Owner only)
 */
router.post('/', authenticate, authorize('restaurant_owner'), [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Restaurant name must be between 2 and 100 characters'),

  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),

  body('phone')
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),

  body('email')
    .isEmail()
    .normalizeEmail(),

  body('cuisine')
    .isArray({ min: 1 })
    .withMessage('At least one cuisine type is required'),

  body('cuisine.*')
    .isIn([
      'American', 'Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian',
      'Thai', 'French', 'Mediterranean', 'Fast Food', 'Pizza', 'Seafood',
      'Vegetarian', 'Vegan', 'Desserts', 'Other'
    ]),

  body('address.street').trim().notEmpty(),
  body('address.city').trim().notEmpty(),
  body('address.state').trim().notEmpty(),
  body('address.zipCode').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Check if user already has a restaurant
    const existingRestaurant = await Restaurant.findOne({ owner: req.user._id });
    if (existingRestaurant) {
      return res.status(409).json({
        success: false,
        message: 'You already have a restaurant registered'
      });
    }

    const restaurantData = {
      ...req.body,
      owner: req.user._id
    };

    const restaurant = new Restaurant(restaurantData);
    await restaurant.save();

    // Populate owner info for response
    await restaurant.populate('owner', 'name email');

    res.status(201).json({
      success: true,
      message: 'Restaurant created successfully',
      data: { restaurant }
    });

  } catch (error) {
    console.error('Create restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating restaurant'
    });
  }
});

/**
 * @route   PUT /api/restaurants/:id
 * @desc    Update restaurant
 * @access  Private (Restaurant Owner only)
 */
router.put('/:id', authenticate, restaurantOwner, [
  param('id').isMongoId(),

  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ min: 10, max: 500 }),
  body('phone').optional().matches(/^\+?[\d\s\-\(\)]+$/),
  body('email').optional().isEmail().normalizeEmail(),
  body('cuisine').optional().isArray({ min: 1 }),
  body('cuisine.*').optional().isIn([
    'American', 'Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian',
    'Thai', 'French', 'Mediterranean', 'Fast Food', 'Pizza', 'Seafood',
    'Vegetarian', 'Vegan', 'Desserts', 'Other'
  ])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const updates = req.body;

    // Update restaurant
    Object.keys(updates).forEach(key => {
      req.restaurant[key] = updates[key];
    });

    await req.restaurant.save();
    await req.restaurant.populate('owner', 'name email');

    res.json({
      success: true,
      message: 'Restaurant updated successfully',
      data: { restaurant: req.restaurant }
    });

  } catch (error) {
    console.error('Update restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating restaurant'
    });
  }
});

/**
 * @route   POST /api/restaurants/:id/menu
 * @desc    Add menu item to restaurant
 * @access  Private (Restaurant Owner only)
 */
router.post('/:id/menu', authenticate, restaurantOwner, [
  param('id').isMongoId(),

  body('category')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Category is required and must be less than 50 characters'),

  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Item name is required'),

  body('price')
    .isNumeric()
    .withMessage('Price must be a number')
    .custom(value => value >= 0),

  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { category, name, description, price, isAvailable = true, isVegetarian = false, isVegan = false } = req.body;

    // Find the category in the menu
    let menuCategory = req.restaurant.menu.find(cat => cat.category.toLowerCase() === category.toLowerCase());

    if (!menuCategory) {
      // Create new category
      menuCategory = { category, items: [] };
      req.restaurant.menu.push(menuCategory);
    }

    // Check if item already exists in this category
    const existingItem = menuCategory.items.find(item =>
      item.name.toLowerCase() === name.toLowerCase()
    );

    if (existingItem) {
      return res.status(409).json({
        success: false,
        message: 'Menu item with this name already exists in this category'
      });
    }

    // Add new item
    const newItem = {
      name,
      description,
      price: parseFloat(price),
      isAvailable,
      isVegetarian,
      isVegan
    };

    menuCategory.items.push(newItem);
    await req.restaurant.save();

    res.status(201).json({
      success: true,
      message: 'Menu item added successfully',
      data: { menuItem: newItem }
    });

  } catch (error) {
    console.error('Add menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding menu item'
    });
  }
});

/**
 * @route   PUT /api/restaurants/:id/menu/:itemId
 * @desc    Update menu item
 * @access  Private (Restaurant Owner only)
 */
router.put('/:id/menu/:itemId', authenticate, restaurantOwner, [
  param('id').isMongoId(),
  param('itemId').isMongoId(),

  body('name').optional().trim().isLength({ min: 1, max: 100 }),
  body('price').optional().isNumeric().custom(value => value >= 0),
  body('description').optional().trim(),
  body('isAvailable').optional().isBoolean(),
  body('isVegetarian').optional().isBoolean(),
  body('isVegan').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const updates = req.body;

    // Find the menu item across all categories
    let menuItem = null;
    let categoryIndex = -1;

    for (let i = 0; i < req.restaurant.menu.length; i++) {
      const category = req.restaurant.menu[i];
      const itemIndex = category.items.findIndex(item => item._id.toString() === req.params.itemId);

      if (itemIndex !== -1) {
        menuItem = category.items[itemIndex];
        categoryIndex = i;
        break;
      }
    }

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    // Update the item
    Object.keys(updates).forEach(key => {
      if (key === 'price') {
        menuItem[key] = parseFloat(updates[key]);
      } else {
        menuItem[key] = updates[key];
      }
    });

    await req.restaurant.save();

    res.json({
      success: true,
      message: 'Menu item updated successfully',
      data: { menuItem }
    });

  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating menu item'
    });
  }
});

/**
 * @route   DELETE /api/restaurants/:id/menu/:itemId
 * @desc    Delete menu item
 * @access  Private (Restaurant Owner only)
 */
router.delete('/:id/menu/:itemId', authenticate, restaurantOwner, [
  param('id').isMongoId(),
  param('itemId').isMongoId()
], async (req, res) => {
  try {
    // Find the menu item and remove it
    let itemRemoved = false;

    for (let i = 0; i < req.restaurant.menu.length; i++) {
      const category = req.restaurant.menu[i];
      const itemIndex = category.items.findIndex(item => item._id.toString() === req.params.itemId);

      if (itemIndex !== -1) {
        category.items.splice(itemIndex, 1);
        itemRemoved = true;

        // Remove category if it has no items
        if (category.items.length === 0) {
          req.restaurant.menu.splice(i, 1);
        }
        break;
      }
    }

    if (!itemRemoved) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    await req.restaurant.save();

    res.json({
      success: true,
      message: 'Menu item deleted successfully'
    });

  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting menu item'
    });
  }
});

/**
 * @route   GET /api/restaurants/:id/orders
 * @desc    Get restaurant orders
 * @access  Private (Restaurant Owner only)
 */
router.get('/:id/orders', authenticate, restaurantOwner, async (req, res) => {
  try {
    const { status, limit = 20, skip = 0 } = req.query;

    let filter = { restaurant: req.params.id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const orders = await require('../models/Order')
      .find(filter)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await require('../models/Order').countDocuments(filter);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          total,
          limit: parseInt(limit),
          skip: parseInt(skip),
          hasMore: (parseInt(skip) + parseInt(limit)) < total
        }
      }
    });

  } catch (error) {
    console.error('Get restaurant orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
});

module.exports = router;
