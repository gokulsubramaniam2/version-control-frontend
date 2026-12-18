import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import VersionTimeline from '../components/VersionTimeline.jsx';

export default function RecordDetail({ base }) {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const isEditor = user.role === 'EDITOR';

  const [record, setRecord] = useState(null);
  const [versions, setVersions] = useState([]);
  const [names, setNames] = useState({});
  const [form, setForm] = useState({ name: '', department: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');

  const load = useCallback(async () => {
    setError('');
    try {
      // The API has no single-record route, so the record comes from GET /records
      const [records, vers] = await Promise.all([api.records(), api.versions(id)]);
      const rec = records.find((r) => r._id === id) || null;
      setRecord(rec);
      setVersions(vers);
      const latest = vers[vers.length - 1];
      if (latest) setForm({ name: latest.name, department: latest.department });
      if (isEditor) {
        const users = await api.users();
        setNames(Object.fromEntries(users.map((u) => [u._id, u.name])));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id, isEditor]);

  useEffect(() => {
    load();
  }, [load]);

  const latest = versions[versions.length - 1];
  const canEdit = isEditor && record && record.createdBy === user.userId;
  const unchanged = latest && form.name.trim() === latest.name && form.department.trim() === latest.department;
  const who = (uid) => (uid === user.userId ? 'You' : names[uid] || (isEditor ? 'Unknown user' : 'Editor'));

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSave = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await api.updateRecord(id, form);
      setNotice(`Saved as version ${latest.versionNumber + 1}. Version ${latest.versionNumber} is now read-only.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading record…</p>;

  if (!record || !latest) {
    return (
      <>
        <p className="notice err" role="alert">{error || 'Record not found.'}</p>
        <Link to={base} className="btn btn-quiet">Back to records</Link>
      </>
    );
  }

  return (
    <>
      <Link to={base} className="back">← All records</Link>
      <div className="page-head">
        <div>
          <h1>{record.name}</h1>
          <p className="muted">
            {record.department} · Created by {who(record.createdBy)} · Assigned to {who(record.assignedTo)}
          </p>
        </div>
        <span className="tag tag-latest big">Version {latest.versionNumber} is latest</span>
      </div>

      {notice && <p className="notice ok" role="status">{notice}</p>}
      {error && <p className="notice err" role="alert">{error}</p>}

      <div className="detail-grid">
        <section>
          <h2>Version history</h2>
          <VersionTimeline versions={versions} />
        </section>

        <aside>
          {canEdit ? (
            <form className="panel" onSubmit={onSave}>
              <h2>Edit latest version</h2>
              <p className="muted small">
                Saving creates version {latest.versionNumber + 1}. Earlier versions stay unchanged.
              </p>
              <label>
                Name
                <input name="name" value={form.name} onChange={onChange} required />
              </label>
              <label>
                Department
                <input name="department" value={form.department} onChange={onChange} required />
              </label>
              <button className="btn btn-primary" disabled={saving || unchanged}>
                {saving ? 'Saving…' : `Save as version ${latest.versionNumber + 1}`}
              </button>
              {unchanged && <p className="hint">Change a field to enable saving.</p>}
            </form>
          ) : (
            <div className="panel">
              <h2>Read-only</h2>
              <p className="muted small">
                {isEditor
                  ? 'Only the editor who created this record can update it.'
                  : 'Viewers can read every version but cannot change them.'}
              </p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
