import { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import ProductGrid from '../components/ProductGrid';
import { useProducts } from '../hooks/useProducts';

export default function HomePage({ navigate, onAuth, notify }) {
  const { products, loading, error } = useProducts('', 'All');
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const visible = featured.length ? featured : products.slice(0, 4);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="app">
      <Navbar navigate={navigate} onAuth={onAuth} />
      <main>
        <Hero productCount={products.length} navigate={navigate} />
        <section className="home-featured">
          <div className="section-heading">
            <div><span className="eyebrow">FEATURED COLLECTION</span><h2>Popular right now</h2></div>
            <button className="text-btn" onClick={() => navigate('#/products')}>View all products →</button>
          </div>
          <ProductGrid products={visible} loading={loading} error={error} navigate={navigate} notify={notify} />
        </section>
      </main>
      <footer><strong>SmartCart</strong><span>Built with React, Express & MongoDB</span><span>© 2026 SmartCart</span></footer>
    </div>
  );
}
