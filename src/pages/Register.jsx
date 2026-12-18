import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { homePathFor, useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'VIEWER', editorCode: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homePathFor(user.role)} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      const payload = { name: form.name, email: form.email, password: form.password, role: form.role };
      if (form.role === 'EDITOR') payload.editorCode = form.editorCode;
      await api.register(payload);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>Create an account</h1>
        {error && <p className="notice err" role="alert">{error}</p>}
        <label>
          Full name
          <input name="name" value={form.name} onChange={onChange} required autoFocus />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={onChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" minLength={8} value={form.password} onChange={onChange} required />
          <span className="hint">At least 8 characters.</span>
        </label>
        <label>
          Role
          <select name="role" value={form.role} onChange={onChange}>
            <option value="VIEWER">Viewer – read records and history</option>
            <option value="EDITOR">Editor – create and update records</option>
          </select>
        </label>
        {form.role === 'EDITOR' && (
          <label>
            Editor registration code
            <input name="editorCode" type="password" value={form.editorCode} onChange={onChange} required />
            <span className="hint">Ask your administrator for this code.</span>
          </label>
        )}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        <p className="muted small">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
