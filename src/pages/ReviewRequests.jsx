import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function ReviewRequests() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await api.profileRequests());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id, status) => {
    setError('');
    setNotice('');
    setBusyId(id);
    try {
      const res = await api.decideProfileRequest(id, status);
      setNotice(res.message);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId('');
    }
  };

  const pending = items.filter((i) => i.status === 'PENDING');
  const decided = items.filter((i) => i.status !== 'PENDING');

  const Card = ({ r }) => (
    <li className="req">
      <div className="req-main">
        <strong>{r.userId?.name || 'Deleted user'}</strong>
        <span className="muted small"> {r.userId?.email}</span>
        <dl className="fields compact">
          <div><dt>New name</dt><dd>{r.requestedName}</dd></div>
          <div><dt>New email</dt><dd>{r.requestedEmail}</dd></div>
          <div><dt>New department</dt><dd>{r.requestedDepartment}</dd></div>
        </dl>
        <span className="muted small">Requested {new Date(r.createdAt).toLocaleString()}</span>
      </div>
      {r.status === 'PENDING' ? (
        <div className="actions">
          <button className="btn btn-primary" disabled={busyId === r._id} onClick={() => decide(r._id, 'APPROVED')}>
            Approve
          </button>
          <button className="btn btn-danger" disabled={busyId === r._id} onClick={() => decide(r._id, 'REJECTED')}>
            Reject
          </button>
        </div>
      ) : (
        <div>
          <span className={`tag ${r.status === 'APPROVED' ? 'tag-latest' : 'tag-old'}`}>
            {r.status === 'APPROVED' ? 'Approved' : 'Rejected'}
          </span>
          <p className="muted small">
            {r.reviewedBy?.name ? `by ${r.reviewedBy.name}` : ''}{' '}
            {r.reviewedAt ? new Date(r.reviewedAt).toLocaleString() : ''}
          </p>
        </div>
      )}
    </li>
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profile change requests</h1>
          <p className="muted">Viewers ask to change their name, email or department. Approving applies the change.</p>
        </div>
      </div>
      {notice && <p className="notice ok" role="status">{notice}</p>}
      {error && <p className="notice err" role="alert">{error}</p>}
      {loading ? (
        <p className="muted">Loading requests…</p>
      ) : (
        <>
          <h2>Waiting for review ({pending.length})</h2>
          {pending.length === 0 ? (
            <p className="muted">No pending requests.</p>
          ) : (
            <ul className="req-list">{pending.map((r) => <Card key={r._id} r={r} />)}</ul>
          )}
          <h2>Decided</h2>
          {decided.length === 0 ? (
            <p className="muted">Nothing decided yet.</p>
          ) : (
            <ul className="req-list">{decided.map((r) => <Card key={r._id} r={r} />)}</ul>
          )}
        </>
      )}
    </>
  );
}
