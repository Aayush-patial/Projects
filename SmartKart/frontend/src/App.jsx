import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import WishlistPage from './pages/WishlistPage';
import OrdersPage from './pages/OrdersPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import ProductDetails from './pages/ProductDetails';
import ProfilePage from './pages/ProfilePage';
import SellerDashboard from './pages/SellerDashboard';
import SellerProducts from './pages/SellerProducts';
import AddProduct from './pages/AddProduct';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import ReturnsPage from './pages/customer/ReturnsPage';
import NotificationsPage from './pages/customer/NotificationsPage';
import RecommendationsPage from './pages/customer/RecommendationsPage';
import SellerAnalytics from './pages/seller/SellerAnalytics';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageProducts from './pages/admin/ManageProducts';
import ManageSellers from './pages/admin/ManageSellers';
import ManageOrders from './pages/admin/ManageOrders';
import ManageReturns from './pages/admin/ManageReturns';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AuditLog from './pages/admin/AuditLog';
import EditProduct from './pages/seller/EditProduct';
import InventoryManagement from './pages/seller/InventoryManagement';
import SellerOrders from './pages/seller/SellerOrders';
import SellerSettings from './pages/seller/SellerSettings';
import NotFoundPage from './pages/NotFoundPage';
import AuthModal from './components/AuthModal';
import { ThemeProvider } from './context/ThemeContext';

function getRoute() {
  return window.location.hash || '#/';
}

function RouterApp() {
  const [route, setRoute] = useState(getRoute);
  const [authMode, setAuthMode] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const sync = () => {
      setRoute(getRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    window.addEventListener('smartcart:navigate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
      window.removeEventListener('smartcart:navigate', sync);
    };
  }, []);

  const navigate = (target) => {
    const next = target.startsWith('#') ? target : `#${target}`;
    if (window.location.hash === next) {
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = next;
    window.dispatchEvent(new Event('smartcart:navigate'));
  };

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__smartCartToast);
    window.__smartCartToast = window.setTimeout(() => setToast(''), 3500);
  };

  // Regex-based extraction is used (instead of a positional route.split('/')[n])
  // so a route's ID segment is always pulled from a named, anchored pattern —
  // safer than relying on a fixed array index that silently breaks if a route's
  // segment depth ever changes.
  const orderTrackId = route.match(/^#\/orders\/([^/]+)\/track$/)?.[1];
  const editProductId = route.match(/^#\/seller\/edit-product\/([^/]+)$/)?.[1];
  const productDetailsId = route.match(/^#\/product\/([^/]+)$/)?.[1];

  let page;
  if (orderTrackId) {
    page = <OrderTrackingPage id={orderTrackId} navigate={navigate} onAuth={setAuthMode} />;
  } else if (route === '#/notifications') {
    page = <NotificationsPage navigate={navigate} />;
  } else if (route === '#/recommendations') {
    page = <RecommendationsPage navigate={navigate} />;
  } else if (editProductId) {
    page = <EditProduct id={editProductId} navigate={navigate} />;
  } else if (route === '#/seller/orders') {
    page = <SellerOrders navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/seller/settings') {
    page = <SellerSettings navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/seller/inventory') {
    page = <InventoryManagement navigate={navigate} />;
  } else if (route === '#/seller/analytics') {
    page = <SellerAnalytics navigate={navigate} />;
  } else if (route === '#/admin/dashboard' || route === '#/admin') {
    page = <AdminDashboard navigate={navigate} />;
  } else if (route === '#/admin/users') {
    page = <ManageUsers navigate={navigate} />;
  } else if (route === '#/admin/products') {
    page = <ManageProducts navigate={navigate} />;
  } else if (route === '#/admin/sellers') {
    page = <ManageSellers navigate={navigate} />;
  } else if (route === '#/admin/orders') {
    page = <ManageOrders navigate={navigate} />;
  } else if (route === '#/admin/returns') {
    page = <ManageReturns navigate={navigate} />;
  } else if (route === '#/admin/analytics') {
    page = <AdminAnalytics navigate={navigate} />;
  } else if (route === '#/admin/audit') {
    page = <AuditLog navigate={navigate} />;
  } else if (route === '#/returns') {
    page = <ReturnsPage navigate={navigate} />;
  } else if (productDetailsId) {
    page = <ProductDetails id={productDetailsId} navigate={navigate} notify={notify} onAuth={setAuthMode} />;
  } else if (route === '#/products') {
    page = <ProductsPage navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/wishlist') {
    page = <WishlistPage navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/orders') {
    page = <OrdersPage navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/cart') {
    page = <CartPage navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/profile') {
    page = <ProfilePage navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/seller/dashboard') {
    page = <SellerDashboard navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/seller/products') {
    page = <SellerProducts navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/seller/add-product') {
    page = <AddProduct navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/checkout') {
    page = <CheckoutPage navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else if (route === '#/' || route === '') {
    page = <HomePage navigate={navigate} onAuth={setAuthMode} notify={notify} />;
  } else {
    page = <NotFoundPage navigate={navigate} />;
  }

  return <>
    {page}
    {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)} />}
    {toast && <div className="toast" role="status" onClick={() => setToast('')}>{toast}<button aria-label="Close notification">×</button></div>}
  </>;
}

export default function App() {
  return <ThemeProvider><AuthProvider><CartProvider><WishlistProvider><RouterApp /></WishlistProvider></CartProvider></AuthProvider></ThemeProvider>;
}
