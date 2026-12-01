import { useEffect, useState } from 'react';
import { productApi } from '../services/api';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import Navbar from '../components/Navbar';

export default function ProductDetails({ id, navigate, notify, onAuth }) {
  const [product, setProduct] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [broken, setBroken] = useState(false);
  const { add } = useCart(); const { toggle, isWishlisted } = useWishlist();
  useEffect(() => { setBroken(false); productApi.get(id).then(setProduct).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [id]);
  if (loading) return <PageShell navigate={navigate} onAuth={onAuth}><div className="state"><div className="spinner"/><strong>Loading product...</strong></div></PageShell>;
  if (error || !product) return <PageShell navigate={navigate} onAuth={onAuth}><div className="state error-state"><strong>{error || 'Product not found'}</strong><button className="primary-btn" onClick={() => navigate('#/products')}>Back to products</button></div></PageShell>;
  const wished = isWishlisted(product._id);
  return <PageShell navigate={navigate} onAuth={onAuth}><section className="details-page"><button className="back-link" onClick={() => navigate('#/products')}>← Back to products</button><div className="details-card"><div className="details-image">{product.image && !broken ? <img src={product.image} alt={product.name} onError={() => setBroken(true)}/> : <span>{product.emoji || '🛍️'}</span>}</div><div className="details-copy"><span className="category-label">{product.category}</span><h1>{product.name}</h1><div className="details-price">{formatPrice(product.price)}</div><p>{product.description}</p><div className="stock-line">{product.stock > 0 ? `✓ ${product.stock} available` : '✕ Out of stock'}</div><div className="details-actions"><button className="primary-btn" disabled={!product.stock} onClick={() => { add(product); notify(`${product.name} added to cart.`); }}>{product.stock ? 'Add to cart' : 'Sold out'}</button><button className={`wishlist-large ${wished ? 'active' : ''}`} onClick={() => toggle(product)}>{wished ? '♥ Saved' : '♡ Wishlist'}</button></div></div></div></section></PageShell>;
}
function PageShell({ children, navigate, onAuth }) { return <div className="app"><Navbar navigate={navigate} onAuth={onAuth}/><main>{children}</main></div>; }
