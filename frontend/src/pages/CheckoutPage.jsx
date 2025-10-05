import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { createOrder } from '../services/orders';
import { CreditCard, MapPin, Phone } from 'lucide-react';

const CheckoutPage = () => {
  const { cartItems, restaurants, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const deliveryAddress = useMemo(() => {
    const a = user?.address || {};
    return {
      street: a.street && a.street.trim() ? a.street : '123 Main St',
      city: a.city && a.city.trim() ? a.city : 'Sample City',
      state: a.state && a.state.trim() ? a.state : 'ST',
      zipCode: a.zipCode && a.zipCode.trim() ? a.zipCode : '00000'
    };
  }, [user]);

  const orderTotal = useMemo(() => {
    const tax = total * 0.0875;
    const deliveryFee = 2.99;
    return {
      subtotal: total,
      tax,
      deliveryFee,
      total: total + tax + deliveryFee
    };
  }, [total]);

  const placeMvpOrder = async () => {
    try {
      setPlacing(true);
      setError('');

      if (!user) {
        throw new Error('You must be logged in to place an order');
      }
      if (!restaurants?.length || !cartItems?.length) {
        throw new Error('Your cart is empty');
      }

      const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');

      // Create one order per restaurant in the cart
      const results = [];
      for (const r of restaurants) {
        const items = r.items.map(i => ({
          menuItem: `${slug(i.name)}-${slug(i.price)}`,
          name: i.name,
          price: i.price,
          quantity: i.quantity
        }));

        const payload = {
          restaurant: r.id || r._id,
          items,
          orderType: 'delivery',
          deliveryAddress,
          contactInfo: { name: user.name, phone: user.phone && /\d/.test(user.phone) ? user.phone : '+10000000000' },
          paymentMethod: 'cash',
          tip: 0,
          notes: 'MVP order',
        };

        const order = await createOrder(payload);
        results.push({ order, r, items });
      }

      // Persist all recent orders locally for dashboard MVP
      const existing = JSON.parse(localStorage.getItem('recentOrders') || '[]');
      const appended = results.map(({ order, r, items }) => ({
        id: order?._id || `local-${Date.now()}-${slug(r.name)}`,
        restaurantName: r.name,
        createdAt: new Date().toISOString(),
        items,
        pricing: order?.pricing || orderTotal,
        status: order?.status || 'pending'
      }));
      const recent = [...appended, ...existing].slice(0, 20);
      localStorage.setItem('recentOrders', JSON.stringify(recent));

      clearCart();
      navigate('/orders');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Checkout</h1>

      {!!error && (
        <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center"><MapPin className="w-5 h-5 mr-2"/>Delivery Address</h2>
        <div className="text-gray-700">
          <div>{deliveryAddress.street}</div>
          <div>{deliveryAddress.city}, {deliveryAddress.state} {deliveryAddress.zipCode}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center"><Phone className="w-5 h-5 mr-2"/>Contact</h2>
        <div className="text-gray-700">
          <div>{user?.name}</div>
          <div>{user?.phone || 'Add a phone in your profile'}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
        <div className="space-y-2 text-sm text-gray-700">
          <div className="flex justify-between"><span>Subtotal</span><span>${orderTotal.subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>Tax</span><span>${orderTotal.tax.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>Delivery Fee</span><span>${orderTotal.deliveryFee.toFixed(2)}</span></div>
          <div className="border-t pt-2 flex justify-between font-semibold text-lg">
            <span>Total</span><span className="text-orange-600">${orderTotal.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <button
        onClick={placeMvpOrder}
        disabled={placing}
        className="w-full py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {placing ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Placing order...
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5 mr-2" /> Place Order (MVP)
          </>
        )}
      </button>
    </div>
  );
};

export default CheckoutPage;
