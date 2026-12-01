import { useEffect, useState } from 'react';
import { productApi } from '../services/api';

export function useProducts(search, category) {
  const [products, setProducts] = useState([]); const [categories, setCategories] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { productApi.categories().then(setCategories).catch(() => {}); }, []);
  useEffect(() => { let active = true; setLoading(true); setError(''); const timer = setTimeout(() => productApi.list({ search: search.trim(), category: category === 'All' ? '' : category }).then((data) => active && setProducts(data.products ?? data)).catch((e) => active && setError(e.message)).finally(() => active && setLoading(false)), 250); return () => { active = false; clearTimeout(timer); }; }, [search, category]);
  return { products, categories, loading, error };
}
