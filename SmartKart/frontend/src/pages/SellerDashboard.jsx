import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { sellerApi } from '../services/api';
import Navbar from '../components/Navbar';
import { formatPrice } from '../utils/format';

const Stat = ({ value, label, hint }) => <div className="seller-stat-card"><strong>{value}</strong><span>{label}</span>{hint && <small>{hint}</small>}</div>;

export default function SellerDashboard({ navigate, onAuth, notify }) {
  const { user, token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    if (!token || user?.role !== 'seller') return;
    setError('');
    sellerApi.dashboard(token).then(setData).catch(e => setError(e.message));
  };
  useEffect(load, [token, user]);

  if (!user) return <><Navbar navigate={navigate} onAuth={onAuth}/><main className="page"><div className="seller-empty"><h1>Seller Dashboard</h1><p>Please login to access your seller dashboard.</p></div></main></>;
  if (user.role !== 'seller' && user.role !== 'admin') return <><Navbar navigate={navigate} onAuth={onAuth}/><main className="page"><div className="seller-empty"><h1>Seller access required</h1><p>Use “Become a Seller” to create a seller account.</p></div></main></>;

  const s = data?.stats || {};
  const approved = data?.profile?.status === 'approved' || user.role === 'admin';

  return <>
    <Navbar navigate={navigate} onAuth={onAuth}/>
    <main className="page seller-dashboard">
      <div className="seller-hero-head">
        <div><span className="seller-eyebrow">SELLER CENTER</span><h1>Seller Dashboard</h1><p>Manage products, orders, inventory and store performance from one place.</p></div>
        <button className="primary-btn" onClick={() => navigate('/seller/add-product')} disabled={!approved}>+ Add Product</button>
      </div>
      {error && <div className="seller-alert seller-alert-error"><div><strong>Unable to load dashboard</strong><span>{error}</span></div><button onClick={load}>Try Again</button></div>}
      {data && <>
        {data.profile?.status === 'pending' && <div className="seller-alert"><div><strong>Seller application pending</strong><span>You can prepare your store, but selling tools will activate after admin approval.</span></div></div>}
        {data.profile?.status === 'rejected' && <div className="seller-alert seller-alert-error"><div><strong>Seller application rejected</strong><span>Please contact the administrator for more information.</span></div></div>}

        <section className="seller-stats-grid">
          <Stat value={s.totalProducts || 0} label="Products" hint={`${s.activeProducts || 0} active`} />
          <Stat value={s.totalOrders || 0} label="Orders" hint={`${s.totalSales || 0} items sold`} />
          <Stat value={formatPrice(s.revenue)} label="Revenue" hint="From your products" />
          <Stat value={s.totalViews || 0} label="Views" hint="Product page views" />
        </section>

        {(s.lowStock || 0) > 0 && <button className="low-stock-banner" onClick={() => navigate('/seller/inventory')}><span>⚠</span><div><strong>{s.lowStock} product{s.lowStock === 1 ? '' : 's'} low in stock</strong><small>Review inventory before you run out.</small></div><b>View inventory →</b></button>}

        <section className="seller-quick-grid">
          <button onClick={() => navigate('/seller/products')}><span>▦</span><div><strong>Manage Products</strong><small>Edit, update stock, activate or remove products.</small></div><b>→</b></button>
          <button onClick={() => navigate('/seller/orders')}><span>▤</span><div><strong>Seller Orders</strong><small>Review orders containing your products.</small></div><b>→</b></button>
          <button onClick={() => navigate('/seller/analytics')}><span>↗</span><div><strong>Analytics</strong><small>See revenue, sales, views and top products.</small></div><b>→</b></button>
          <button onClick={() => navigate('/seller/inventory')}><span>□</span><div><strong>Inventory</strong><small>Monitor stock and low-stock products.</small></div><b>→</b></button>
          <button onClick={() => navigate('/seller/settings')}><span>⚙</span><div><strong>Store Settings</strong><small>Update your store name, logo and description.</small></div><b>→</b></button>
        </section>
      </>}
      {!data && !error && <div className="seller-loading"><div className="loader-dot"/><p>Loading your dashboard...</p></div>}
    </main>
  </>;
}
