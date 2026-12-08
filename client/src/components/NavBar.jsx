import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="topbar">
      <Link className="brand" to={token ? '/my-appointments' : '/'}>
        <span className="brand-mark">M</span>
        <span>MediSlot</span>
      </Link>
      {token && (
        <nav className="nav-links" aria-label="Main navigation">
          {user?.role === 'patient' && <>
            <NavLink to="/book">Book appointment</NavLink>
            <NavLink to="/my-appointments">My appointments</NavLink>
          </>}
          {user?.role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
          <span className="user-chip">{user?.name}</span>
          <button type="button" className="text-button" onClick={handleLogout}>Log out</button>
        </nav>
      )}
    </header>
  );
}
