const express = require('express');
const { body, param, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const { authenticate, authorize, restaurantOwner } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Place a new order
 * @access  Private (Customers only)
 */
router.post('/', authenticate, authorize('customer'), [
  // For MVP, allow either a MongoId or a known dummy slug id string
  body('restaurant')
    .custom((value) => {
      const isMongo = /^[a-fA-F0-9]{24}$/.test(String(value));
      const isDummy = typeof value === 'string' && value.length > 0;
      return isMongo || isDummy;
    })
    .withMessage('Valid restaurant ID is required'),

  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),

  body('items.*.menuItem')
    .custom((value) => {
      const isMongo = /^[a-fA-F0-9]{24}$/.test(String(value));
      const isDummy = typeof value === 'string' && value.length > 0;
      return isMongo || isDummy;
    })
    .withMessage('Valid menu item ID is required'),

  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),

  body('orderType')
    .isIn(['delivery', 'pickup'])
    .withMessage('Order type must be delivery or pickup'),

  body('deliveryAddress.street')
    .if(body('orderType').equals('delivery'))
    .notEmpty()
    .withMessage('Street address is required for delivery'),

  body('deliveryAddress.city')
    .if(body('orderType').equals('delivery'))
    .notEmpty()
    .withMessage('City is required for delivery'),

  body('deliveryAddress.state')
    .if(body('orderType').equals('delivery'))
    .notEmpty()
    .withMessage('State is required for delivery'),

  body('deliveryAddress.zipCode')
    .if(body('orderType').equals('delivery'))
    .notEmpty()
    .withMessage('ZIP code is required for delivery'),

  body('contactInfo.name')
    .trim()
    .notEmpty()
    .withMessage('Contact name is required'),

  body('contactInfo.phone')
    .isString()
    .withMessage('Valid contact phone is required'),

  body('paymentMethod')
    .isIn(['cash', 'card', 'digital_wallet'])
    .withMessage('Payment method must be cash, card, or digital_wallet'),

  body('tip')
    .optional()
    .isNumeric()
    .custom(value => value >= 0)
    .withMessage('Tip must be a positive number')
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

    const {
      restaurant: restaurantId,
      items,
      orderType,
      deliveryAddress,
      contactInfo,
      paymentMethod,
      tip = 0,
      notes
    } = req.body;

    // Verify restaurant exists and is active
    // Support dummy restaurants by slug id for MVP
    let restaurant = null;
    if (/^[a-fA-F0-9]{24}$/.test(String(restaurantId))) {
      restaurant = await Restaurant.findById(restaurantId);
    }
    if (!restaurant) {
      const { dummyRestaurants } = require('../utils/seedData');
      restaurant = dummyRestaurants.find(r => r._id === restaurantId);
    }

    if (!restaurant || restaurant.isActive === false) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found or inactive'
      });
    }

    // Verify all menu items exist and are available
    let validItems = [];
    let subtotal = 0;

    const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

    for (const item of items) {
      let foundItem = null;

      // Find the menu item in restaurant's menu (supports dummy ids or ObjectId)
      for (const category of restaurant.menu) {
        const menuItem = category.items.find(menuItem => {
          const menuIdExact = menuItem._id ? String(menuItem._id) : null;
          const incomingExact = String(item.menuItem);
          if (menuIdExact && menuIdExact === incomingExact) return true;

          const backendSlug = `${slugify(menuItem.name)}-${slugify(menuItem.price)}`;
          const incomingSlug = slugify(item.menuItem);
          return backendSlug === incomingSlug;
        });

        if (menuItem && (menuItem.isAvailable ?? true)) {
          foundItem = {
            menuItem: menuItem._id || `${slugify(menuItem.name)}-${slugify(menuItem.price)}`,
            name: menuItem.name,
            price: menuItem.price,
            quantity: item.quantity,
            specialInstructions: item.specialInstructions || ''
          };
          break;
        }
      }

      if (!foundItem) {
        return res.status(400).json({
          success: false,
          message: `Menu item ${item.menuItem} not found or not available`
        });
      }

      validItems.push(foundItem);
      subtotal += foundItem.price * foundItem.quantity;
    }

    // Calculate totals
    const tax = subtotal * 0.0875; // 8.75% tax rate (example)
    const deliveryFee = orderType === 'delivery' ? (restaurant.deliveryFee || 2.99) : 0;
    const totalTip = parseFloat(tip) || 0;
    const total = subtotal + tax + deliveryFee + totalTip;

    // Check minimum order requirement
    if (total < restaurant.minimumOrder) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is $${restaurant.minimumOrder.toFixed(2)}`
      });
    }

    // Create order data
    const orderData = {
      customer: req.user._id,
      restaurant: restaurantId,
      items: validItems,
      status: 'pending',
      orderType,
      contactInfo,
      paymentMethod,
      paymentStatus: 'pending',
      notes,
      pricing: {
        subtotal: subtotal,
        tax: tax,
        deliveryFee: deliveryFee,
        tip: totalTip,
        total: total
      }
    };

    if (orderType === 'delivery') {
      orderData.deliveryAddress = deliveryAddress;
    }

    // MVP: If restaurant is a dummy (non-ObjectId), don't persist to DB; return a mock order
    const isMongoRestaurant = /^[a-fA-F0-9]{24}$/.test(String(restaurantId));
    if (!isMongoRestaurant) {
      const mockId = (Date.now().toString(16) + '0000000000000000').slice(0, 24);
      const order = {
        _id: mockId,
        ...orderData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      return res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        data: { order }
      });
    }

    // Persist real orders (when restaurant exists in DB)
    const order = new Order(orderData);
    await order.save();

    await order.populate('customer', 'name email');
    await order.populate('restaurant', 'name');

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { order }
    });

  } catch (error) {
    console.error('Place order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while placing order'
    });
  }
});

/**
 * @route   GET /api/orders
 * @desc    Get user's orders with pagination
 * @access  Private (Customers only)
 */
router.get('/', authenticate, authorize('customer'), [
  // Optional query parameters
  body('status').optional().isIn([
    'pending', 'confirmed', 'preparing', 'ready',
    'out_for_delivery', 'delivered', 'cancelled'
  ]),
  body('limit').optional().isInt({ min: 1, max: 50 }),
  body('skip').optional().isInt({ min: 0 })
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

    const { status, limit = 10, skip = 0 } = req.query;

    let filter = { customer: req.user._id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('restaurant', 'name image cuisine')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Order.countDocuments(filter);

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
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get order details
 * @access  Private (Customer or Restaurant Owner)
 */
router.get('/:id', authenticate, [
  param('id').isMongoId().withMessage('Valid order ID is required')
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

    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('restaurant', 'name phone email address');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user has permission to view this order
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own orders.'
      });
    }

    if (req.user.role === 'restaurant_owner' && order.restaurant._id.toString() !== req.params.restaurantId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view orders for your restaurant.'
      });
    }

    res.json({
      success: true,
      data: { order }
    });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
});

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status (Restaurant Owner only)
 * @access  Private (Restaurant Owner only)
 */
router.put('/:id/status', authenticate, [
  param('id').isMongoId(),

  body('status')
    .isIn(['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'])
    .withMessage('Invalid status'),

  body('notes').optional().trim()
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

    const { status, notes } = req.body;

    // Find the order
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'owner');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns the restaurant
    if (req.user.role !== 'admin' && order.restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update orders for your restaurant.'
      });
    }

    // Validate status transition
    const validTransitions = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['preparing', 'cancelled'],
      'preparing': ['ready', 'cancelled'],
      'ready': ['out_for_delivery', 'cancelled'],
      'out_for_delivery': ['delivered', 'cancelled'],
      'delivered': [], // Final state
      'cancelled': []  // Final state
    };

    if (!validTransitions[order.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from ${order.status} to ${status}`
      });
    }

    // Update order status
    await order.updateStatus(status, req.user, notes);

    // Populate updated order for response
    await order.populate('customer', 'name email');
    await order.populate('restaurant', 'name');

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: { order }
    });

  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order status'
    });
  }
});

/**
 * @route   DELETE /api/orders/:id
 * @desc    Cancel order (Customer only)
 * @access  Private (Customer only)
 */
router.delete('/:id', authenticate, authorize('customer'), [
  param('id').isMongoId()
], async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns the order
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own orders.'
      });
    }

    // Check if order can be cancelled
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status: ${order.status}`
      });
    }

    // Update order status to cancelled
    await order.updateStatus('cancelled', req.user, 'Order cancelled by customer');

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling order'
    });
  }
});

/**
 * @route   GET /api/orders/restaurant/:restaurantId
 * @desc    Get orders for a specific restaurant (Restaurant Owner only)
 * @access  Private (Restaurant Owner only)
 */
router.get('/restaurant/:restaurantId', authenticate, restaurantOwner, [
  param('restaurantId').isMongoId(),

  body('status').optional().isIn([
    'pending', 'confirmed', 'preparing', 'ready',
    'out_for_delivery', 'delivered', 'cancelled'
  ]),
  body('limit').optional().isInt({ min: 1, max: 50 }),
  body('skip').optional().isInt({ min: 0 })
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

    const { status, limit = 20, skip = 0 } = req.query;

    let filter = { restaurant: req.params.restaurantId };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Order.countDocuments(filter);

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
      message: 'Server error while fetching restaurant orders'
    });
  }
});

/**
 * @route   GET /api/orders/:id/track
 * @desc    Track order status (Public - for delivery tracking)
 * @access  Public (but requires order ID)
 */
router.get('/:id/track', [
  param('id').isMongoId()
], async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name phone estimatedDeliveryTime')
      .select('status orderType estimatedDeliveryTime actualDeliveryTime createdAt statusHistory');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: {
        order: {
          id: order._id,
          status: order.status,
          orderType: order.orderType,
          estimatedDeliveryTime: order.estimatedDeliveryTime,
          actualDeliveryTime: order.actualDeliveryTime,
          createdAt: order.createdAt,
          restaurant: order.restaurant,
          statusHistory: order.statusHistory
        }
      }
    });

  } catch (error) {
    console.error('Track order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while tracking order'
    });
  }
});

module.exports = router;
