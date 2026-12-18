import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ViewerProfile() {
  const { setProfile } = useAuth();
  const [me, setMe] = useState(null);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', department: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const [p, reqs] = await Promise.all([api.profile(), api.profileRequests()]);
      setMe(p);
      setProfile(p);
      setRequests(reqs);
      setForm((f) => (f.name || f.email ? f : { name: p.name, email: p.email, department: p.department || '' }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [setProfile]);

  useEffect(() => {
    load();
  }, [load]);

  const hasPending = requests.some((r) => r.status === 'PENDING');
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const res = await api.submitProfileRequest(form);
      setNotice(res.message);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="muted">Loading profile…</p>;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My profile</h1>
          <p className="muted">Changes are applied after an editor approves your request.</p>
        </div>
      </div>
      {notice && <p className="notice ok" role="status">{notice}</p>}
      {error && <p className="notice err" role="alert">{error}</p>}

      <div className="detail-grid">
        <section>
          <h2>Current details</h2>
          {me && (
            <dl className="fields panel">
              <div><dt>Name</dt><dd>{me.name}</dd></div>
              <div><dt>Email</dt><dd>{me.email}</dd></div>
              <div><dt>Department</dt><dd>{me.department || 'Not set'}</dd></div>
            </dl>
          )}

          <h2>Your requests</h2>
          {requests.length === 0 ? (
            <p className="muted">You haven't submitted any requests.</p>
          ) : (
            <ul className="req-list">
              {requests.map((r) => (
                <li key={r._id} className="req">
                  <div className="req-main">
                    <span>{r.requestedName} · {r.requestedEmail} · {r.requestedDepartment}</span>
                    <br />
                    <span className="muted small">{new Date(r.createdAt).toLocaleString()}</span>
                  </div>
                  <span className={`tag ${r.status === 'APPROVED' ? 'tag-latest' : r.status === 'PENDING' ? 'tag-pending' : 'tag-old'}`}>
                    {r.status.charAt(0) + r.status.slice(1).toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside>
          <form className="panel" onSubmit={onSubmit}>
            <h2>Request a change</h2>
            {hasPending && <p className="notice warn">You already have a pending request. Wait for a decision before sending another.</p>}
            <label>
              Name
              <input name="name" value={form.name} onChange={onChange} required disabled={hasPending} />
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={onChange} required disabled={hasPending} />
            </label>
            <label>
              Department
              <input name="department" value={form.department} onChange={onChange} required disabled={hasPending} />
            </label>
            <button className="btn btn-primary" disabled={busy || hasPending}>
              {busy ? 'Sending…' : 'Send request'}
            </button>
          </form>
        </aside>
      </div>
    </>
  );
}
