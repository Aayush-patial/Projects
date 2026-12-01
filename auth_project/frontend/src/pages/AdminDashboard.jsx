import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch, authFetch } from '../api/api';
import './AdminDashboard.css';

const EMPTY_FORM = {
  title: '',
  price: '',
  image: '',
};

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/admin/login');
  }, [logout, navigate]);

  const loadProducts = useCallback(async () => {
    try {
      const res = await apiFetch('/products/getallproducts');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      setLoadError('Could not load products');
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const startEdit = (product) => {
    setEditingId(product._id);
    setForm({
      title: product.title || '',
      price: product.price ?? '',
      image: product.image || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const payload = {
      title: form.title.trim(),
      price: parseFloat(form.price),
      image: form.image.trim(),
    };

    try {
      const res = await authFetch(
        editingId ? `/products/updateproduct/${editingId}` : '/products/addproducts',
        { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(payload) },
        handleUnauthorized
      );
      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || 'Could not save product');
        return;
      }

      cancelEdit();
      loadProducts();
    } catch (err) {
      setFormError(err.message || 'Something went wrong');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await authFetch(`/products/deleteproduct/${id}`, { method: 'DELETE' }, handleUnauthorized);
      loadProducts();
    } catch (err) {
      alert(err.message || 'Could not delete product');
    }
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-topbar">
        <h1>Crate and Barrel — Admin</h1>
        <button onClick={handleLogout}>Log Out</button>
      </header>

      <section className="admin-panel">
        <h2>{editingId ? 'Edit Product' : 'Add Product'}</h2>
        <form onSubmit={handleSubmit}>
          <label htmlFor="title">Title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} required />

          <label htmlFor="price">Price (₹)</label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={handleChange}
            required
          />

          <label htmlFor="image">Image URL</label>
          <input id="image" name="image" value={form.image} onChange={handleChange} required />

          <div className="admin-form-actions">
            <button type="submit">Save Product</button>
            {editingId && (
              <button type="button" className="admin-cancel-btn" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
          {formError && <p className="admin-error">{formError}</p>}
        </form>
      </section>

      <section className="admin-panel">
        <h2>Products</h2>
        {loadError && <p className="admin-error">{loadError}</p>}
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Price</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.title}</td>
                <td>₹{Number(p.price).toLocaleString("en-IN")}</td>
                <td>
                  <img src={p.image} alt={p.title} style={{ height: '40px' }} />
                </td>
                <td className="admin-row-actions">
                  <button className="admin-edit-btn" onClick={() => startEdit(p)}>
                    Edit
                  </button>
                  <button className="admin-delete-btn" onClick={() => handleDelete(p._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
