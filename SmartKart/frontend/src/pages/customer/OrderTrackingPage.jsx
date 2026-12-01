import { useEffect, useMemo, useState } from 'react';
import Navbar from '../../components/Navbar';
import { trackingApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const STEPS = [
  { key: 'processing', label: 'Order placed', icon: '✓', description: 'We received your order.' },
  { key: 'confirmed', label: 'Confirmed', icon: '✓', description: 'Your order has been confirmed.' },
  { key: 'packed', label: 'Packed', icon: '□', description: 'Your items are being packed.' },
  { key: 'shipped', label: 'Shipped', icon: '↗', description: 'Your package is on the way.' },
  { key: 'out_for_delivery', label: 'Out for delivery', icon: '⌁', description: 'Your order will arrive soon.' },
  { key: 'delivered', label: 'Delivered', icon: '✓', description: 'Order delivered successfully.' }
];

const LABELS = Object.fromEntries(STEPS.map((s) => [s.key, s.label]));

export default function OrderTrackingPage({ id, navigate, onAuth }) {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) { setError('Please log in to track your order.'); return; }
    setError('');
    trackingApi.get(token, id).then(setData).catch((e) => setError(e.message || 'Unable to load tracking.'));
  }, [id, token]);

  const currentIndex = useMemo(() => {
    if (!data || data.status === 'cancelled') return -1;
    return Math.max(0, STEPS.findIndex((step) => step.key === data.status));
  }, [data]);

  const historyByStatus = useMemo(() => new Map((data?.history || []).map((entry) => [entry.status, entry])), [data]);

  return <div className="app">
    <Navbar navigate={navigate} onAuth={onAuth} />
    <main className="simple-page tracking-page">
      <button className="back-link" onClick={() => navigate('#/orders')}>← Back to my orders</button>
      <div className="tracking-heading">
        <div><span className="eyebrow">ORDER TRACKING</span><h1>Track your order</h1><p>{id ? `Order #${id.slice(-8).toUpperCase()}` : ''}</p></div>
        {data && <span className={`status order-status ${data.status}`}>{data.status === 'cancelled' ? 'Cancelled' : (LABELS[data.status] || data.status)}</span>}
      </div>

      {error ? <div className="empty-panel tracking-error"><span>⚠️</span><h2>{error}</h2><button className="primary-btn" onClick={() => navigate('#/orders')}>Back to orders</button></div>
        : !data ? <div className="state tracking-loading"><div className="spinner" /><p>Loading your order journey...</p></div>
          : data.status === 'cancelled' ? <section className="tracking-card cancelled-card"><div className="tracking-cancel-icon">×</div><h2>This order was cancelled</h2><p>Your order is no longer being processed.</p></section>
            : <>
              <section className="tracking-summary-card">
                <div><span>Current status</span><strong>{LABELS[data.status] || data.status}</strong></div>
                <div><span>Estimated delivery</span><strong>{data.estimatedDelivery ? new Date(data.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' }) : 'Not available yet'}</strong></div>
              </section>

              <section className="tracking-card">
                <h2>Delivery timeline</h2>
                <div className="tracking-timeline">
                  {STEPS.map((step, index) => {
                    const completed = index <= currentIndex;
                    const current = index === currentIndex;
                    const history = historyByStatus.get(step.key);
                    return <div className={`timeline-step ${completed ? 'completed' : ''} ${current ? 'current' : ''}`} key={step.key}>
                      <div className="timeline-rail"><span className="timeline-dot">{completed ? '✓' : step.icon}</span>{index < STEPS.length - 1 && <span className="timeline-line" />}</div>
                      <div className="timeline-content"><strong>{step.label}</strong><p>{history?.note || step.description}</p>{history?.changedAt && <small>{new Date(history.changedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small>}</div>
                    </div>;
                  })}
                </div>
              </section>

              {(data.history || []).length > 1 && <section className="tracking-card activity-card"><h2>Order activity</h2>{data.history.slice().reverse().map((entry, index) => <div className="activity-row" key={`${entry.status}-${index}`}><span>{LABELS[entry.status] || entry.status.replaceAll('_', ' ')}</span><p>{entry.note || 'Status updated'}</p><small>{new Date(entry.changedAt).toLocaleString('en-IN')}</small></div>)}</section>}
            </>}
    </main>
  </div>;
}
