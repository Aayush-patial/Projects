import ProductCard from './ProductCard';
export default function ProductGrid({ products, loading, error, navigate, notify }) {
  if (loading) return <div className="state"><div className="spinner"/><strong>Loading products...</strong></div>;
  if (error) return <div className="state error-state"><span className="empty-icon">⚠️</span><strong>Could not load products</strong><span>{error}</span></div>;
  if (!products.length) return <div className="state"><span className="empty-icon">🔎</span><strong>No products found</strong><span>Try another search or category.</span></div>;
  return <div className="product-grid">{products.map((product) => <ProductCard key={product._id} product={product} navigate={navigate} notify={notify}/>)}</div>;
}
