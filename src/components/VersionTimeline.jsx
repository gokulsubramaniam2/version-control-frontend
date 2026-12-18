const fmt = (d) => new Date(d).toLocaleString();

// versions: array sorted ascending by versionNumber (as the API returns it).
// Shown newest first. Only the newest is marked latest; all others are read-only.
export default function VersionTimeline({ versions }) {
  if (!versions.length) return <p className="muted">No versions yet.</p>;

  const latestNumber = versions[versions.length - 1].versionNumber;
  const prevOf = (v) => versions.find((x) => x.versionNumber === v.versionNumber - 1);
  const ordered = [...versions].reverse();

  return (
    <ol className="timeline">
      {ordered.map((v) => {
        const isLatest = v.versionNumber === latestNumber;
        const prev = prevOf(v);
        const nameChanged = prev && prev.name !== v.name;
        const deptChanged = prev && prev.department !== v.department;
        return (
          <li key={v._id} className={`tl-item ${isLatest ? 'is-latest' : 'is-old'}`}>
            <span className="tl-node" aria-hidden="true" />
            <div className="tl-card">
              <div className="tl-head">
                <strong>Version {v.versionNumber}</strong>
                {isLatest ? (
                  <span className="tag tag-latest">Latest · editable</span>
                ) : (
                  <span className="tag tag-old">Read-only</span>
                )}
                <time className="muted small">{fmt(v.createdAt)}</time>
              </div>
              <dl className="fields">
                <div>
                  <dt>Name</dt>
                  <dd className={nameChanged ? 'changed' : ''}>
                    {v.name}
                    {nameChanged && <span className="was">was: {prev.name}</span>}
                  </dd>
                </div>
                <div>
                  <dt>Department</dt>
                  <dd className={deptChanged ? 'changed' : ''}>
                    {v.department}
                    {deptChanged && <span className="was">was: {prev.department}</span>}
                  </dd>
                </div>
              </dl>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
