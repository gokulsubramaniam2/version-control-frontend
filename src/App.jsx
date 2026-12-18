import { Navigate, Route, Routes } from 'react-router-dom';
import { homePathFor, useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import RecordCreate from './pages/RecordCreate.jsx';
import RecordDetail from './pages/RecordDetail.jsx';
import ReviewRequests from './pages/ReviewRequests.jsx';
import ViewerProfile from './pages/ViewerProfile.jsx';

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? homePathFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* EDITOR: /records (create, update), /users, /profile-change-requests (review) */}
      <Route element={<ProtectedRoute role="EDITOR" />}>
        <Route element={<Layout />}>
          <Route path="/editor" element={<Dashboard base="/editor" />} />
          <Route path="/editor/records/new" element={<RecordCreate />} />
          <Route path="/editor/records/:id" element={<RecordDetail base="/editor" />} />
          <Route path="/editor/requests" element={<ReviewRequests />} />
        </Route>
      </Route>

      {/* VIEWER: read-only /records + versions, /profile, submit /profile-change-requests */}
      <Route element={<ProtectedRoute role="VIEWER" />}>
        <Route element={<Layout />}>
          <Route path="/viewer" element={<Dashboard base="/viewer" />} />
          <Route path="/viewer/records/:id" element={<RecordDetail base="/viewer" />} />
          <Route path="/viewer/profile" element={<ViewerProfile />} />
        </Route>
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
