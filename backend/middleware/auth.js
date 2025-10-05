const { verifyToken, extractTokenFromHeader } = require('../utils/jwt');
const User = require('../models/User');

/**
 * Middleware to authenticate JWT tokens
 * Adds user object to request if token is valid
 */
const authenticate = async (req, res, next) => {
  try {
    // Try to get token from header first
    let token = extractTokenFromHeader(req.headers.authorization);

    // If not in header, try cookies
    if (!token) {
      token = req.cookies?.accessToken;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify token
    const decoded = verifyToken(token);

    // Check if user still exists and is active
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token is valid but user no longer exists.'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated.'
      });
    }

    // Update last login time
    user.lastLogin = new Date();
    await user.save();

    // Add user to request object
    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Middleware to check if user has required role
 * @param {String|Array} roles - Required role(s)
 */
const authorize = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    const userRole = req.user.role;
    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${userRole}`
      });
    }

    next();
  };
};

/**
 * Middleware to check if user owns the resource or is admin
 * @param {String} resourceUserId - Field name containing the resource owner's user ID
 */
const resourceOwnerOrAdmin = (resourceUserId = 'user') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    // Admins can access any resource
    if (req.user.role === 'admin') {
      return next();
    }

    // Check if user owns the resource
    const resourceOwnerId = req.body[resourceUserId] || req.params[resourceUserId] || req.query[resourceUserId];

    if (!resourceOwnerId) {
      return res.status(400).json({
        success: false,
        message: 'Resource owner ID not provided.'
      });
    }

    if (req.user._id.toString() !== resourceOwnerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only access your own resources.'
      });
    }

    next();
  };
};

/**
 * Middleware to check if user is restaurant owner for restaurant-specific operations
 */
const restaurantOwner = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    // Admins can access any restaurant
    if (req.user.role === 'admin') {
      return next();
    }

    if (req.user.role !== 'restaurant_owner') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Restaurant owner access required.'
      });
    }

    // If restaurant ID is provided in params, check ownership
    if (req.params.restaurantId) {
      const Restaurant = require('../models/Restaurant');
      const restaurant = await Restaurant.findById(req.params.restaurantId);

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: 'Restaurant not found.'
        });
      }

      if (restaurant.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only manage your own restaurant.'
        });
      }

      // Add restaurant to request object
      req.restaurant = restaurant;
    }

    next();

  } catch (error) {
    console.error('Restaurant owner middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during authorization check.'
    });
  }
};

/**
 * Optional authentication middleware
 * Adds user to request if token is valid, but doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token = extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      token = req.cookies?.accessToken;
    }

    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('-password');

      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Ignore token errors for optional auth
    next();
  }
};

module.exports = {
  authenticate,
  authorize,
  resourceOwnerOrAdmin,
  restaurantOwner,
  optionalAuth
};
