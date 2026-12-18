import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const isEditor = user.role === 'EDITOR';

  const links = isEditor
    ? [
        { to: '/editor', label: 'Records', end: true },
        { to: '/editor/records/new', label: 'New record' },
        { to: '/editor/requests', label: 'Profile requests' }
      ]
    : [
        { to: '/viewer', label: 'Records', end: true },
        { to: '/viewer/profile', label: 'My profile' }
      ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Record versions</span>
          <nav className="nav" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="who">
            <span className="who-name">{profile?.name || 'Signed in'}</span>
            <span className={`role-chip ${isEditor ? 'editor' : 'viewer'}`}>
              {isEditor ? 'Editor' : 'Viewer'}
            </span>
            <button className="btn btn-quiet" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
