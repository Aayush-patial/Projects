import { useState } from 'react';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product, navigate, notify }) {
  const { add } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const [broken, setBroken] = useState(false);
  const wished = isWishlisted(product._id);
  const addProduct = () => { add(product); notify?.(`${product.name} added to cart.`); };
  return <article className="product-card">
    <div className="product-visual" onClick={() => navigate(`#/product/${product._id}`)} role="button" tabIndex="0" onKeyDown={(e) => e.key === 'Enter' && navigate(`#/product/${product._id}`)}>
      {product.image && !broken ? <img src={product.image} alt={product.name} loading="lazy" onError={() => setBroken(true)} /> : <span>{product.emoji || '🛍️'}</span>}
      {product.featured && <span className="featured">Featured</span>}
      {product.stock === 0 && <span className="sold-out">Sold out</span>}
      <button className={`wishlist-btn ${wished ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); toggle(product); }} aria-label="Add to wishlist">{wished ? '♥' : '♡'}</button>
    </div>
    <div className="product-info"><span className="category-label">{product.category || 'General'}</span><h3>{product.name}</h3><p>{product.description}</p><div className="product-bottom"><strong>{formatPrice(product.price)}</strong><div className="product-actions"><button className="details-btn" onClick={() => navigate(`#/product/${product._id}`)}>View</button><button className="add-btn" disabled={!product.stock} onClick={addProduct}>{product.stock ? '+ Add' : 'Unavailable'}</button></div></div></div>
  </article>;
}
