import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import api from '../services/api';
import { Clock, ShoppingCart, Utensils, MapPin, ArrowRight, RefreshCw } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const { cartItems, restaurants } = useCart();
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(false);

  const cartCount = useMemo(() => cartItems?.reduce((t, i) => t + i.quantity, 0) || 0, [cartItems]);

  useEffect(() => {
    const loadSuggested = async () => {
      try {
        setLoading(true);
        const res = await api.get('/restaurants', { params: { limit: 6 } });
        setSuggested(res.data.data.restaurants);
      } finally {
        setLoading(false);
      }
    };
    loadSuggested();
  }, []);

  const recentOrders = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('recentOrders') || '[]');
    } catch {
      return [];
    }
  }, []);

  // Keep recent orders count in sync if localStorage changes (e.g., new orders placed)
  const [recentCount, setRecentCount] = useState(recentOrders.length);
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'recentOrders') {
        try {
          const list = JSON.parse(e.newValue || '[]');
          setRecentCount(Array.isArray(list) ? list.length : 0);
        } catch {
          setRecentCount(0);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    // Also poll once on mount in case orders were added in this same tab
    try {
      const list = JSON.parse(localStorage.getItem('recentOrders') || '[]');
      setRecentCount(Array.isArray(list) ? list.length : 0);
    } catch { setRecentCount(0); }
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome{user?.name ? `, ${user.name}` : ''}!</h1>
        <p className="text-gray-600 mt-2">Here's a quick snapshot of your food journey.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-5 flex items-center">
          <ShoppingCart className="w-8 h-8 text-orange-600" />
          <div className="ml-4">
            <div className="text-sm text-gray-600">Items in Cart</div>
            <div className="text-2xl font-bold">{cartCount}</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5 flex items-center">
          <Utensils className="w-8 h-8 text-orange-600" />
          <div className="ml-4">
            <div className="text-sm text-gray-600">Restaurants in Cart</div>
            <div className="text-2xl font-bold">{restaurants?.length || 0}</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-5 flex items-center">
          <Clock className="w-8 h-8 text-orange-600" />
          <div className="ml-4">
            <div className="text-sm text-gray-600">Recent Orders</div>
            <div className="text-2xl font-bold">{recentCount}</div>
          </div>
        </div>
      </div>

      {/* Continue Ordering */}
      {restaurants?.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Continue your order</h2>
            <Link to="/cart" className="text-orange-600 hover:text-orange-700 font-medium flex items-center">
              Go to Cart <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="space-y-3">
            {restaurants.map(r => (
              <div key={r.id} className="flex justify-between items-center border-b last:border-b-0 pb-3">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded bg-orange-100 flex items-center justify-center mr-3">🍽️</div>
                  <div>
                    <div className="font-medium text-gray-900">{r.name}</div>
                    <div className="text-sm text-gray-500">{r.items.length} item(s)</div>
                  </div>
                </div>
                <Link to={`/restaurants/${r.id}`} className="text-sm text-orange-600 hover:text-orange-700 font-medium">
                  Add more
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="flex justify-between items-center mb-4 mt-2">
        <h2 className="text-xl font-semibold text-gray-900">Recent orders</h2>
        <Link to="/orders" className="text-sm text-orange-600 hover:text-orange-700">View all</Link>
      </div>
      {recentOrders.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 mb-8 text-gray-600">No recent orders yet.</div>
      ) : (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="space-y-3">
            {recentOrders.slice(0,5).map(o => (
              <div key={o.id} className="flex justify-between items-center border-b last:border-b-0 pb-3">
                <div>
                  <div className="font-medium text-gray-900">{o.restaurantName}</div>
                  <div className="text-sm text-gray-500">{new Date(o.createdAt).toLocaleString()} • {o.items.reduce((t,i)=>t+i.quantity,0)} item(s)</div>
                </div>
                <div className="text-sm font-semibold text-gray-900">${(o.pricing?.total || 0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Restaurants */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Suggested restaurants</h2>
        <button onClick={() => window.location.reload()} className="text-sm text-gray-600 hover:text-gray-800 flex items-center">
          <RefreshCw className="w-4 h-4 mr-1" /> Refresh
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 bg-gray-100 rounded animate-pulse" />
          ))
        ) : (
          suggested.map((restaurant) => (
            <Link
              key={restaurant._id}
              to={`/restaurants/${restaurant._id}`}
              className="bg-white rounded-lg shadow hover:shadow-md transition overflow-hidden"
            >
              <div className="h-32 bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                <div className="text-4xl">🍽️</div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-gray-900">{restaurant.name}</div>
                    <div className="text-sm text-gray-600 line-clamp-2">{restaurant.description}</div>
                  </div>
                  <div className="text-xs text-gray-500 flex items-center">
                    <MapPin className="w-3 h-3 mr-1" />
                    {restaurant.address.city}
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
