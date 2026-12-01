import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../services/api';
import { formatPrice } from '../utils/format';

const STATUS_LABELS = {
  processing: 'Processing', confirmed: 'Confirmed', packed: 'Packed', shipped: 'Shipped',
  out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
  pending: 'Payment pending', paid: 'Paid', failed: 'Payment failed'
};

function ProductThumb({ item }) {
  const [broken, setBroken] = useState(false);
  if (item.image && !broken) {
    return <div className="order-product-thumb"><img src={item.image} alt={item.name} onError={() => setBroken(true)} /></div>;
  }
  return <div className="order-product-thumb order-product-fallback">{item.emoji || '🛍️'}</div>;
}

export default function OrdersPage({ navigate, onAuth, notify }) {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    if (!token) { setLoading(false); return; }
    setLoading(true);
    setError('');
    orderApi.list(token).then(setOrders).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };

  useEffect(load, [token]);

  const cancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await orderApi.cancel(token, id);
      notify('Order cancelled successfully.');
      load();
    } catch (e) { notify(e.message); }
  };

  return <div className="app">
    <Navbar navigate={navigate} onAuth={onAuth} />
    <section className="simple-page orders-page">
      <div className="page-title">
        <span className="eyebrow">ACCOUNT</span>
        <h1>Your orders</h1>
        <p>Track your SmartCart purchases, delivery progress and payment status.</p>
      </div>

      {!user ? <div className="empty-panel"><span>🔐</span><h2>Log in to see your orders</h2><p>Your order history is available after signing in.</p><button className="primary-btn" onClick={() => onAuth('login')}>Log in</button></div>
        : loading ? <div className="state"><div className="spinner" /></div>
          : error ? <div className="state error-state">{error}<button className="outline-btn" onClick={load}>Try again</button></div>
            : !orders.length ? <div className="empty-panel"><span>📦</span><h2>No orders yet</h2><p>Your completed purchases will appear here.</p><button className="primary-btn" onClick={() => navigate('#/products')}>Start shopping</button></div>
              : <div className="orders-list">
                {orders.map((order) => {
                  const canCancel = ['processing', 'confirmed'].includes(order.orderStatus);
                  return <article className="order-card order-card-enhanced" key={order._id}>
                    <header className="order-header">
                      <div>
                        <div className="order-id-row"><span className="order-label">ORDER</span><strong>#{order._id.slice(-8).toUpperCase()}</strong></div>
                        <span className="order-date">Placed {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      </div>
                      <div className="order-badges">
                        <span className={`status order-status ${order.orderStatus}`}>{STATUS_LABELS[order.orderStatus] || order.orderStatus}</span>
                        <span className={`status payment-status ${order.paymentStatus}`}>{STATUS_LABELS[order.paymentStatus] || order.paymentStatus}</span>
                      </div>
                    </header>

                    <div className="order-items order-items-enhanced">
                      {order.items.map((item) => <div className="order-item-row" key={`${order._id}-${item.product}`}>
                        <ProductThumb item={item} />
                        <div className="order-item-info"><strong>{item.name}</strong><span>Quantity: {item.quantity} × {formatPrice(item.price)}</span></div>
                        <strong className="order-item-total">{formatPrice(item.price * item.quantity)}</strong>
                      </div>)}
                    </div>

                    <footer className="order-footer">
                      <div className="order-meta">
                        <span className="order-location">📍 {order.shippingAddress?.city}, {order.shippingAddress?.state}</span>
                        <span className="order-delivery">{order.estimatedDelivery ? `Expected by ${new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'Delivery estimate will be updated soon'}</span>
                      </div>
                      <div className="order-actions">
                        <div className="order-total"><span>Total</span><strong>{formatPrice(order.total)}</strong></div>
                        <button className="outline-btn track-btn" onClick={() => navigate(`#/orders/${order._id}/track`)}>Track order</button>
                        {canCancel && <button className="danger-btn" onClick={() => cancel(order._id)}>Cancel order</button>}
                      </div>
                    </footer>
                  </article>;
                })}
              </div>}
    </section>
  </div>;
}
