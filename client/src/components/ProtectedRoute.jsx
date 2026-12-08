import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role }) {
  const { token, user } = useAuth();
  const location = useLocation();
  if (!token) return <Navigate to="/" replace state={{ from: location }} />;
  if (role && user?.role !== role) {
    return <Navigate to={user?.role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }
  return <Outlet />;
}
