import { useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage({ navigate, onAuth, notify }) {
  const { user, token, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);

  if (!user) {
    return <div className="app"><Navbar navigate={navigate} onAuth={onAuth}/><section className="simple-page"><div className="empty-panel"><span>🔐</span><h2>Log in to edit your profile</h2><p>Your profile settings are available after you sign in.</p><button className="primary-btn" onClick={() => onAuth('login')}>Log in</button></div></section></div>;
  }

  const change = (key) => (e) => setForm((value) => ({ ...value, [key]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const payload = { name: form.name, email: form.email };
      if (form.newPassword) { payload.currentPassword = form.currentPassword; payload.newPassword = form.newPassword; }
      await updateProfile(payload);
      setForm((value) => ({ ...value, currentPassword: '', newPassword: '' }));
      notify('Profile updated successfully.');
    } catch (error) { notify(error.message); }
    finally { setBusy(false); }
  };

  return <div className="app"><Navbar navigate={navigate} onAuth={onAuth}/><section className="simple-page profile-page">
    <div className="page-title"><span className="eyebrow">ACCOUNT</span><h1>Edit profile</h1><p>Update your personal details and password.</p></div>
    <div className="profile-layout">
      <aside className="profile-card profile-summary"><div className="avatar">{user.name.charAt(0).toUpperCase()}</div><h2>{user.name}</h2><p>{user.email}</p><span className="profile-role">{user.role}</span></aside>
      <form className="checkout-card profile-card" onSubmit={submit}>
        <h2>Personal information</h2>
        <div className="form-grid">
          <label className="wide">Full name<input required minLength="2" maxLength="60" value={form.name} onChange={change('name')} /></label>
          <label className="wide">Email address<input required type="email" value={form.email} onChange={change('email')} /></label>
        </div>
        <h2 className="profile-section-title">Change password</h2>
        <p className="profile-hint">Leave these fields empty if you don't want to change your password.</p>
        <div className="form-grid">
          <label>Current password<input type="password" value={form.currentPassword} onChange={change('currentPassword')} autoComplete="current-password" /></label>
          <label>New password<input type="password" minLength="6" value={form.newPassword} onChange={change('newPassword')} autoComplete="new-password" /></label>
        </div>
        <div className="profile-actions"><button type="button" className="outline-btn" onClick={() => navigate('#/')}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button></div>
      </form>
    </div>
  </section></div>;
}
