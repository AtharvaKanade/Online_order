import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Star, Clock, DollarSign, MapPin } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const RestaurantListPage = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const cuisines = [
    'American', 'Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian',
    'Thai', 'French', 'Mediterranean', 'Fast Food', 'Pizza', 'Seafood',
    'Vegetarian', 'Vegan', 'Desserts', 'Other'
  ];

  const priceRanges = [
    { value: '$', label: 'Budget-friendly' },
    { value: '$$', label: 'Moderate' },
    { value: '$$$', label: 'Expensive' },
    { value: '$$$$', label: 'Very Expensive' }
  ];

  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        limit: 9,
        skip: (currentPage - 1) * 9,
        ...(selectedCuisine && { cuisine: selectedCuisine }),
        ...(selectedPriceRange && { priceRange: selectedPriceRange })
      };

      const response = await api.get('/restaurants', { params });

      if (currentPage === 1) {
        setRestaurants(response.data.data.restaurants);
      } else {
        setRestaurants(prev => [...prev, ...response.data.data.restaurants]);
      }

      setHasMore(response.data.data.pagination.hasMore);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedCuisine, selectedPriceRange]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const handleSearch = () => {
    if (searchTerm.trim()) {
      // For now, we'll filter locally. In a real app, you'd make an API call
      const filtered = restaurants.filter(restaurant =>
        restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.cuisine.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setRestaurants(filtered);
    } else {
      fetchRestaurants();
    }
  };

  const handleCuisineFilter = (cuisine) => {
    setSelectedCuisine(cuisine);
    setCurrentPage(1);
  };

  const handlePriceFilter = (priceRange) => {
    setSelectedPriceRange(priceRange);
    setCurrentPage(1);
  };

  const loadMore = () => {
    if (hasMore && !loading) {
      setCurrentPage(prev => prev + 1);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Restaurants</h1>
        <p className="text-gray-600">Discover amazing restaurants and order delicious food</p>
      </div>

      {/* Search Bar */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search restaurants, cuisines, or dishes..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            Search
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center">
            <Filter className="w-5 h-5 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>

          {/* Cuisine Filter */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleCuisineFilter('')}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${
                selectedCuisine === ''
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Cuisines
            </button>
            {cuisines.slice(0, 6).map(cuisine => (
              <button
                key={cuisine}
                onClick={() => handleCuisineFilter(cuisine)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  selectedCuisine === cuisine
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {cuisine}
              </button>
            ))}
          </div>

          {/* Price Range Filter */}
          <div className="flex gap-2">
            {priceRanges.map(range => (
              <button
                key={range.value}
                onClick={() => handlePriceFilter(range.value)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  selectedPriceRange === range.value
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {range.value}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Restaurant Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {restaurants.map((restaurant) => (
          <Link
            key={restaurant._id}
            to={`/restaurants/${restaurant._id}`}
            className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden"
          >
            {/* Restaurant Image Placeholder */}
            <div className="h-48 bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
              <div className="text-6xl">
                {restaurant.cuisine[0] === 'Italian' ? '🍕' :
                 restaurant.cuisine[0] === 'American' ? '🍔' :
                 restaurant.cuisine[0] === 'Japanese' ? '🍱' :
                 restaurant.cuisine[0] === 'Mexican' ? '🌮' :
                 restaurant.cuisine[0] === 'Vegetarian' || restaurant.cuisine[0] === 'Vegan' ? '🥗' : '🍽️'}
              </div>
            </div>

            {/* Restaurant Info */}
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{restaurant.name}</h3>
                <div className="flex items-center">
                  <div className="flex items-center mr-2">
                    {renderStars(restaurant.rating)}
                  </div>
                  <span className="text-sm text-gray-600">({restaurant.totalReviews})</span>
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{restaurant.description}</p>

              <div className="flex items-center text-sm text-gray-500 mb-2">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{restaurant.address.city}, {restaurant.address.state}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-gray-500">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>{getDeliveryTime(restaurant.estimatedDeliveryTime)}</span>
                </div>
                <div className="flex items-center text-gray-500">
                  <DollarSign className="w-4 h-4 mr-1" />
                  <span>{formatPriceRange(restaurant.priceRange)}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {restaurant.cuisine.slice(0, 3).map(cuisine => (
                  <span
                    key={cuisine}
                    className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                  >
                    {cuisine}
                  </span>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">
                    Min. Order: <span className="font-medium">${restaurant.minimumOrder}</span>
                  </span>
                  <span className="text-gray-600">
                    Delivery: <span className="font-medium">${restaurant.deliveryFee}</span>
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Loading Spinner */}
      {loading && (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="large" />
        </div>
      )}

      {/* Load More Button */}
      {hasMore && !loading && restaurants.length > 0 && (
        <div className="text-center">
          <button
            onClick={loadMore}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Load More Restaurants
          </button>
        </div>
      )}

      {/* No Results */}
      {!loading && restaurants.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🍽️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants found</h3>
          <p className="text-gray-600">
            Try adjusting your search criteria or browse all restaurants.
          </p>
        </div>
      )}
    </div>
  );
};

export default RestaurantListPage;
