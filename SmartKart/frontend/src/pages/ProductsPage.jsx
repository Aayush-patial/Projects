import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ProductFilters from '../components/ProductFilters';
import ProductGrid from '../components/ProductGrid';
import { useProducts } from '../hooks/useProducts';

export default function ProductsPage({ navigate, onAuth, notify }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const { products, categories, loading, error } = useProducts(search, category);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="app">
      <Navbar navigate={navigate} onAuth={onAuth} />
      <main className="products-page">
        <section className="simple-page products-catalog">
          <div className="page-title">
            <span className="eyebrow">OUR COLLECTION</span>
            <h1>All products</h1>
            <p>Search the catalogue, filter by category, and open any product for complete details.</p>
          </div>
          <ProductFilters search={search} setSearch={setSearch} category={category} setCategory={setCategory} categories={categories} />
          <ProductGrid products={products} loading={loading} error={error} navigate={navigate} notify={notify} />
        </section>
      </main>
      <footer><strong>SmartCart</strong><span>Built with React, Express & MongoDB</span><span>© 2026 SmartCart</span></footer>
    </div>
  );
}
