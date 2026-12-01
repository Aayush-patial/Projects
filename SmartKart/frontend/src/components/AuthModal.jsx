import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ mode, onClose }) {
  const { login, signup } = useAuth();
  const isSeller = mode === 'seller';
  const [form, setForm] = useState({ name: '', email: '', password: '', storeName: '', description: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      if (mode === 'login') {
        const result = await login({ email: form.email, password: form.password });
        onClose();
        if (result.user?.role === 'admin') window.location.hash = '#/admin/dashboard';
        else if (result.user?.role === 'seller') window.location.hash = '#/seller/dashboard';
      } else {
        const result = await signup({
          ...form,
          ...(isSeller ? { role: 'seller' } : {})
        });
        onClose();
        if (isSeller && result.user?.role === 'seller') {
          window.location.hash = '#/seller/dashboard';
        }
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const title = mode === 'login'
    ? 'Welcome back'
    : isSeller
      ? 'Become a seller'
      : 'Create your account';

  const subtitle = mode === 'login'
    ? 'Log in to continue shopping.'
    : isSeller
      ? 'Create your store account. An admin will review it before selling is activated.'
      : 'Join SmartCart and keep your cart ready.';

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose}>×</button>
        <span className="modal-icon">{mode === 'login' ? '👋' : isSeller ? '🏪' : '✨'}</span>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <form onSubmit={submit}>
          {mode !== 'login' && (
            <label>
              Name
              <input required minLength="2" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name" />
            </label>
          )}

          {isSeller && (
            <>
              <label>
                Store name
                <input required minLength="2" value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  placeholder="Your store name" />
              </label>
              <label>
                Store description
                <textarea value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What do you sell?" rows="3" />
              </label>
            </>
          )}

          <label>
            Email
            <input required type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com" />
          </label>

          <label>
            Password
            <input required minLength="6" type="password" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters" />
          </label>

          {message && <div className="form-message">{message}</div>}

          <button className="primary-btn full" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Log in' : isSeller ? 'Create seller account' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
}
