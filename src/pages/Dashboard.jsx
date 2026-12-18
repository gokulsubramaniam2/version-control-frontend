import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard({ base }) {
  const { user } = useAuth();
  const isEditor = user.role === 'EDITOR';
  const [records, setRecords] = useState([]);
  const [names, setNames] = useState({});
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const recs = await api.records();
        if (cancelled) return;
        setRecords(recs);
        if (isEditor) {
          const users = await api.users();
          if (!cancelled) setNames(Object.fromEntries(users.map((u) => [u._id, u.name])));
        }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isEditor]);

  const who = (id) => (id === user.userId ? 'You' : names[id] || (isEditor ? 'Unknown user' : 'Editor'));

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => r.name.toLowerCase().includes(q) || r.department.toLowerCase().includes(q));
  }, [records, query]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{isEditor ? 'Your records' : 'Records shared with you'}</h1>
          <p className="muted">
            {isEditor
              ? 'Records you created or that are assigned to you. Updating one saves a new version.'
              : 'Open a record to see its full version history. Viewers cannot change records.'}
          </p>
        </div>
        {isEditor && (
          <Link to="/editor/records/new" className="btn btn-primary">
            New record
          </Link>
        )}
      </div>

      {error && <p className="notice err" role="alert">{error}</p>}

      {loading ? (
        <p className="muted">Loading records…</p>
      ) : records.length === 0 ? (
        <div className="empty">
          <p>
            {isEditor
              ? 'You have no records yet. Create one and assign it to a user.'
              : 'Nothing has been assigned to you yet.'}
          </p>
          {isEditor && (
            <Link to="/editor/records/new" className="btn btn-primary">
              Create the first record
            </Link>
          )}
        </div>
      ) : (
        <>
          <input
            className="search"
            type="search"
            placeholder="Filter by name or department"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter records"
          />
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Created by</th>
                  <th>Assigned to</th>
                  <th>Last updated</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r._id}>
                    <td data-label="Name">
                      <Link to={`${base}/records/${r._id}`} className="row-link">
                        {r.name}
                      </Link>
                    </td>
                    <td data-label="Department">{r.department}</td>
                    <td data-label="Created by">{who(r.createdBy)}</td>
                    <td data-label="Assigned to">{who(r.assignedTo)}</td>
                    <td data-label="Last updated">{new Date(r.updatedAt).toLocaleString()}</td>
                    <td>
                      <Link to={`${base}/records/${r._id}`} className="btn btn-quiet">
                        {isEditor && r.createdBy === user.userId ? 'Open / edit' : 'View history'}
                      </Link>
                    </td>
                  </tr>
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted">No records match “{query}”.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
