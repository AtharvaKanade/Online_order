import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../services/orders';
import { Clock, MapPin, Receipt, RefreshCw } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const map = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-indigo-100 text-indigo-800',
    ready: 'bg-teal-100 text-teal-800',
    out_for_delivery: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  const cls = map[status] || 'bg-gray-100 text-gray-800';
  return <span className={`px-2 py-1 rounded text-xs font-medium ${cls}`}>{status.replace(/_/g, ' ')}</span>;
};

const OrderHistoryPage = () => {
  const [loading, setLoading] = useState(false);
  const [serverOrders, setServerOrders] = useState([]);
  const [filter, setFilter] = useState('all');

  const localOrders = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('recentOrders') || '[]');
    } catch {
      return [];
    }
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const apiOrders = await getMyOrders({ limit: 50 });
      setServerOrders(apiOrders);
    } catch {
      // ignore: fallback to local orders only
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const merged = useMemo(() => {
    const byId = new Map();
    // Prefer server orders when ids collide
    serverOrders.forEach(o => byId.set(String(o._id), {
      id: String(o._id),
      restaurantName: o.restaurant?.name || 'Restaurant',
      createdAt: o.createdAt,
      items: o.items || [],
      pricing: o.pricing,
      status: o.status
    }));
    localOrders.forEach(o => {
      const id = String(o.id);
      if (!byId.has(id)) byId.set(id, o);
    });
    let arr = Array.from(byId.values());
    if (filter !== 'all') arr = arr.filter(o => o.status === filter);
    return arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [serverOrders, localOrders, filter]);

  const totalItems = (order) => order.items?.reduce((t, i) => t + (i.quantity || 0), 0) || 0;
  const totalPrice = (order) => (order.pricing?.total ?? (
    (order.pricing?.subtotal || 0) + (order.pricing?.tax || 0) + (order.pricing?.deliveryFee || 0) + (order.pricing?.tip || 0)
  ));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Order History</h1>
        <button onClick={loadOrders} className="text-sm text-gray-600 hover:text-gray-800 flex items-center">
          <RefreshCw className="w-4 h-4 mr-1"/> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        {['all','pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1 rounded-full ${filter===s? 'bg-orange-600 text-white':'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
          >
            {s.replace(/_/g,' ')}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({length:5}).map((_,i)=>(<div key={i} className="h-24 bg-gray-100 rounded animate-pulse"/>))}
        </div>
      ) : merged.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
          <Receipt className="w-10 h-10 mx-auto mb-2"/>
          No orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {merged.map(order => (
            <div key={order.id} className="bg-white rounded-lg shadow p-5">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-lg font-semibold text-gray-900">{order.restaurantName}</div>
                  <div className="text-sm text-gray-600 flex items-center">
                    <Clock className="w-4 h-4 mr-1"/>
                    {new Date(order.createdAt).toLocaleString()} • {totalItems(order)} items
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">${totalPrice(order).toFixed(2)}</div>
                  <div className="mt-1"><StatusBadge status={order.status || 'pending'}/></div>
                </div>
              </div>

              {/* Items preview */}
              <div className="mt-3 text-sm text-gray-700">
                {order.items?.slice(0,3).map((i,idx)=> (
                  <div key={idx} className="flex justify-between">
                    <span>{i.quantity}x {i.name}</span>
                    <span>${(i.price*i.quantity).toFixed(2)}</span>
                  </div>
                ))}
                {order.items?.length > 3 && (
                  <div className="text-gray-500">+ {order.items.length - 3} more</div>
                )}
              </div>

              <div className="mt-4 flex justify-end gap-3 text-sm">
                <Link to={`/restaurants`} className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded">Order again</Link>
                <Link to={`/orders/${order.id}/track`} className="px-3 py-2 bg-orange-600 text-white hover:bg-orange-700 rounded">Track</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
