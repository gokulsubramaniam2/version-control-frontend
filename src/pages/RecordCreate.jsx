import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

export default function RecordCreate() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', department: '', assignedTo: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.users().then(setUsers).catch((e) => setError(e.message));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.createRecord(form);
      navigate(`/editor/records/${res.data._id}`, { state: { notice: 'Record created as version 1.' } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>New record</h1>
          <p className="muted">The record starts at version 1. Each later edit adds a new version.</p>
        </div>
      </div>
      <form className="panel form-narrow" onSubmit={onSubmit}>
        {error && <p className="notice err" role="alert">{error}</p>}
        <label>
          Name
          <input name="name" value={form.name} onChange={onChange} required autoFocus />
        </label>
        <label>
          Department
          <input name="department" value={form.department} onChange={onChange} required />
        </label>
        <label>
          Assign to
          <select name="assignedTo" value={form.assignedTo} onChange={onChange} required>
            <option value="" disabled>Select a user</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.role.toLowerCase()}) – {u.email}
              </option>
            ))}
          </select>
        </label>
        <div className="actions">
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Creating…' : 'Create record'}
          </button>
          <Link to="/editor" className="btn btn-quiet">Cancel</Link>
        </div>
      </form>
    </>
  );
}
