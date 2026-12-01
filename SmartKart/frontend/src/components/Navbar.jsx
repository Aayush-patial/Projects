import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ navigate, onAuth }) {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { wishlist } = useWishlist();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(window.location.hash || '#/');

  useEffect(() => {
    const sync = () => setCurrent(window.location.hash || '#/');
    window.addEventListener('hashchange', sync);
    window.addEventListener('smartcart:navigate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('smartcart:navigate', sync);
    };
  }, []);

  const go = (hash) => {
    setOpen(false);
    navigate(hash);
  };

  const links = user?.role === 'seller' ? [
    ['Home', '#/'],
    ['Products', '#/products'],
    ['My Products', '#/seller/products'],
    ['Orders', '#/seller/orders'],
    ['Analytics', '#/seller/analytics'],
    ['Seller Dashboard', '#/seller/dashboard'],
  ] : [
    ['Home', '#/'],
    ['Products', '#/products'],
    ['Wishlist', '#/wishlist'],
    ['Orders', '#/orders'],
    ['Cart', '#/cart'],
    ...(user?.role === 'admin' ? [['Admin Dashboard', '#/admin/dashboard']] : []),
  ];

  const active = (hash) => hash === '#/' ? current === '#/' : current === hash || current.startsWith(`${hash}/`);

  return <header className="navbar">
    <button className="brand" onClick={() => go('#/')} aria-label="Go to SmartCart home">
      <span className="brand-mark">S</span><span>SmartCart</span>
    </button>

    <nav className={`nav-links ${open ? 'mobile-open' : ''}`} aria-label="Primary navigation">
      {links.map(([label, hash]) => <button
        type="button"
        key={label}
        className={`nav-link ${active(hash) ? 'active' : ''}`}
        onClick={() => go(hash)}
      >
        <span>{label}</span>
        {label === 'Wishlist' && wishlist.length > 0 && <span className="nav-count">{wishlist.length}</span>}
        {label === 'Cart' && <span className="cart-badge">{count}</span>}
      </button>)}

      <div className="mobile-nav-actions">
        {user && <button className="outline-btn" onClick={() => go(user.role === 'seller' ? '#/seller/settings' : '#/profile')}>{user.role === 'seller' ? 'Store Settings' : 'Profile'}</button>}
        <button className="theme-toggle" type="button" onClick={toggleTheme}>{theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'}</button>
        {user ? <button className="outline-btn" onClick={() => { logout(); setOpen(false); }}>Logout</button> : <>
          <button className="outline-btn" onClick={() => { onAuth('login'); setOpen(false); }}>Login</button>
          <button className="primary-btn" onClick={() => { onAuth('signup'); setOpen(false); }}>Sign up</button>
        </>}
      </div>
    </nav>

    <div className="nav-actions">
      <button className="theme-toggle desktop-theme" type="button" onClick={toggleTheme} aria-label="Toggle dark mode">{theme === 'dark' ? '☀️' : '🌙'}</button>
      {user ? <>
        <button className="profile-chip desktop-only" onClick={() => go(user.role === 'seller' ? '#/seller/settings' : '#/profile')} aria-label="Open profile"><span className="profile-avatar-small">{user.name.charAt(0).toUpperCase()}</span>{user.name.split(' ')[0]}</button>
        <button className="outline-btn desktop-only" onClick={logout}>Logout</button>
      </> : <>
        <button className="outline-btn desktop-only" onClick={() => onAuth('seller')}>Become a Seller</button>
        <button className="outline-btn desktop-only" onClick={() => onAuth('login')}>Login</button>
        <button className="primary-btn small desktop-only" onClick={() => onAuth('signup')}>Sign up</button>
      </>}
      <button className="menu-toggle" type="button" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(v => !v)}>
        <span/><span/><span/>
      </button>
    </div>
  </header>;
}
