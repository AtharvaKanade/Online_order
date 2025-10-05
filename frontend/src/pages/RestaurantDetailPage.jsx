import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Clock,
  DollarSign,
  MapPin,
  Phone,
  Mail,
  Plus,
  Minus,
  ShoppingCart,
  CheckCircle,
  Leaf,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCart } from '../contexts/CartContext';

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [cartQuantities, setCartQuantities] = useState({});
  const [addedToCart, setAddedToCart] = useState(new Set());
  const { addToCart, cartItems } = useCart();

  const fetchRestaurant = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/restaurants/${id}`);
      setRestaurant(response.data.data.restaurant);

      // Set first category as active
      if (response.data.data.restaurant.menu && response.data.data.restaurant.menu.length > 0) {
        setActiveCategory(response.data.data.restaurant.menu[0].category);
      }
    } catch (error) {
      console.error('Error fetching restaurant:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRestaurant();
  }, [fetchRestaurant]);

  const handleQuantityChange = (menuItemId, change) => {
    setCartQuantities(prev => ({
      ...prev,
      [menuItemId]: Math.max(0, (prev[menuItemId] || 0) + change)
    }));
  };

  const handleAddToCart = (item) => {
    const key = item._id || item.id || `${item.name}-${String(item.price)}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const quantity = cartQuantities[key] || 1;

    if (quantity > 0) {
      addToCart({
        restaurantId: restaurant._id,
        restaurantName: restaurant.name,
        item: {
          ...item,
          id: key,
          quantity
        }
      });

      setAddedToCart(prev => new Set([...prev, key]));

      // Reset quantity after adding to cart
      setCartQuantities(prev => ({
        ...prev,
        [key]: 0
      }));

      // Remove from added set after animation
      setTimeout(() => {
        setAddedToCart(prev => {
          const newSet = new Set(prev);
          newSet.delete(key);
          return newSet;
        });
      }, 2000);
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${
          index < Math.floor(rating)
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const getDeliveryTime = (time) => {
    return `${time} min`;
  };

  const formatPriceRange = (range) => {
    const labels = {
      '$': 'Budget-friendly',
      '$$': 'Moderate',
      '$$$': 'Expensive',
      '$$$$': 'Very Expensive'
    };
    return labels[range] || range;
  };


  const getDietaryIcons = (item) => {
    const icons = [];

    if (item.isVegetarian) {
      icons.push(
        <span key="veg" className="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
          <Leaf className="w-3 h-3 mr-1" />
          Vegetarian
        </span>
      );
    }

    if (item.isVegan) {
      icons.push(
        <span key="vegan" className="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full ml-1">
          <Leaf className="w-3 h-3 mr-1" />
          Vegan
        </span>
      );
    }

    return icons;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Restaurant not found</h1>
          <Link
            to="/restaurants"
            className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Back to Restaurants
          </Link>
        </div>
      </div>
    );
  }


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Restaurant Header */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        {/* Restaurant Image Placeholder */}
        <div className="h-64 bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
          <div className="text-8xl">
            {restaurant.cuisine[0] === 'Italian' ? '🍕' :
             restaurant.cuisine[0] === 'American' ? '🍔' :
             restaurant.cuisine[0] === 'Japanese' ? '🍱' :
             restaurant.cuisine[0] === 'Mexican' ? '🌮' :
             restaurant.cuisine[0] === 'Vegetarian' || restaurant.cuisine[0] === 'Vegan' ? '🥗' : '🍽️'}
          </div>
        </div>

        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{restaurant.name}</h1>
              <p className="text-gray-600 mb-3">{restaurant.description}</p>

              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{restaurant.address.city}, {restaurant.address.state}</span>
                </div>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 mr-1" />
                  <span>{restaurant.phone}</span>
                </div>
                <div className="flex items-center">
                  <Mail className="w-4 h-4 mr-1" />
                  <span>{restaurant.email}</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end mb-2">
                <div className="flex items-center mr-3">
                  {renderStars(restaurant.rating)}
                </div>
                <span className="text-lg font-semibold text-gray-900">{restaurant.rating}</span>
                <span className="text-gray-600 ml-1">({restaurant.totalReviews} reviews)</span>
              </div>
              <div className="text-sm text-gray-500">
                <span>{formatPriceRange(restaurant.priceRange)}</span>
              </div>
            </div>
          </div>

          {/* Restaurant Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <Clock className="w-6 h-6 mx-auto mb-2 text-gray-600" />
              <div className="text-sm font-medium text-gray-900">Delivery Time</div>
              <div className="text-lg font-bold text-orange-600">{getDeliveryTime(restaurant.estimatedDeliveryTime)}</div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <DollarSign className="w-6 h-6 mx-auto mb-2 text-gray-600" />
              <div className="text-sm font-medium text-gray-900">Delivery Fee</div>
              <div className="text-lg font-bold text-orange-600">${restaurant.deliveryFee}</div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">💰</div>
              <div className="text-sm font-medium text-gray-900">Min. Order</div>
              <div className="text-lg font-bold text-orange-600">${restaurant.minimumOrder}</div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <div className="text-2xl mb-2">⭐</div>
              <div className="text-sm font-medium text-gray-900">Rating</div>
              <div className="text-lg font-bold text-orange-600">{restaurant.rating}</div>
            </div>
          </div>

          {/* Cuisine Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {restaurant.cuisine.map(cuisine => (
              <span
                key={cuisine}
                className="px-3 py-1 text-sm bg-orange-100 text-orange-800 rounded-full"
              >
                {cuisine}
              </span>
            ))}
          </div>

          {/* Operating Hours */}
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-3">Operating Hours</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
              {Object.entries(restaurant.operatingHours).map(([day, hours]) => (
                <div key={day} className="flex justify-between">
                  <span className="capitalize font-medium">{day}:</span>
                  <span className={hours.closed ? 'text-red-500' : 'text-gray-600'}>
                    {hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Menu Categories */}
        {restaurant.menu && restaurant.menu.length > 0 && (
          <div className="border-b">
            <div className="flex overflow-x-auto p-4 space-x-4">
              {restaurant.menu.map((category) => (
                <button
                  key={category.category}
                  onClick={() => setActiveCategory(category.category)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                    activeCategory === category.category
                      ? 'bg-orange-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.category} ({category.items.length})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Menu Items */}
        <div className="p-6">
          {restaurant.menu && restaurant.menu.length > 0 ? (
            restaurant.menu
              .filter(category => activeCategory === '' || category.category === activeCategory)
              .map((category) => (
                <div key={category.category} className="mb-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{category.category}</h3>

                  <div className="space-y-4">
                    {category.items.map((item) => {
                      const stableId = item._id || item.id || `${item.name}-${String(item.price)}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                      return (
                      <div key={stableId} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="text-lg font-semibold text-gray-900">{item.name}</h4>
                            <span className="text-lg font-bold text-orange-600">${item.price}</span>
                          </div>

                          {item.description && (
                            <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                          )}

                          {/* Dietary Information */}
                          <div className="flex items-center space-x-2 mb-2">
                            {getDietaryIcons(item)}
                          </div>

                          {/* Allergens */}
                          {item.allergens && item.allergens.length > 0 && (
                            <div className="flex items-center text-xs text-gray-500">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              <span>Allergens: {item.allergens.join(', ')}</span>
                            </div>
                          )}

                          {/* Preparation Time */}
                          <div className="text-xs text-gray-500 mt-1">
                            Prep time: {item.preparationTime} min
                          </div>
                        </div>

                        {/* Add to Cart Section */}
                        <div className="ml-6 flex items-center space-x-3">
                          {item.isAvailable ? (
                            <>
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleQuantityChange(stableId, -1)}
                                  className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
                                  disabled={(cartQuantities[stableId] || 0) === 0}
                                >
                                  <Minus className="w-4 h-4" />
                                </button>

                                <span className="w-12 text-center font-medium">
                                  {cartQuantities[stableId] || 0}
                                </span>

                                <button
                                  onClick={() => handleQuantityChange(stableId, 1)}
                                  className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center hover:bg-orange-700 transition-colors"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>

                              <button
                                onClick={() => handleAddToCart(item)}
                                disabled={(cartQuantities[stableId] || 0) === 0}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center ${
                                  (cartQuantities[stableId] || 0) > 0
                                    ? 'bg-orange-600 text-white hover:bg-orange-700'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                              >
                                {addedToCart.has(stableId) ? (
                                  <>
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Added!
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart className="w-4 h-4 mr-2" />
                                    Add to Cart
                                  </>
                                )}
                              </button>
                            </>
                          ) : (
                            <span className="px-3 py-2 bg-red-100 text-red-800 rounded-lg text-sm font-medium">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    )})}
                  </div>
                </div>
              ))
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🍽️</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items available</h3>
              <p className="text-gray-600">This restaurant hasn't added any menu items yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart Summary (if items in cart) */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-4 right-4 bg-orange-600 text-white p-4 rounded-lg shadow-lg">
          <div className="flex items-center space-x-3">
            <ShoppingCart className="w-5 h-5" />
            <span className="font-medium">
              {cartItems.reduce((total, item) => total + item.quantity, 0)} items in cart
            </span>
            <Link
              to="/cart"
              className="bg-white text-orange-600 px-3 py-1 rounded text-sm font-medium hover:bg-gray-100"
            >
              View Cart
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetailPage;
