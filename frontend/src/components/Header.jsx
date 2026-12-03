import { Link, NavLink } from 'react-router';
import { useAuth } from '../context/AuthContext';

const link = ({ isActive }) => `py-1 font-semibold ${isActive ? 'border-b-3 border-auto' : 'text-moss hover:text-ink'}`;

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-2 py-6">
      <Link to="/" className="mr-auto flex items-center gap-2 text-2xl font-extrabold tracking-tight">
        <img src="/auto.svg" alt="" className="h-7" /> Daari
      </Link>
      <NavLink to="/" end className={link}>Find</NavLink>
      <NavLink to="/offer" className={link}>Offer</NavLink>
      {user && <NavLink to="/trips" className={link}>My trips</NavLink>}
      {user ? (
        <button className="text-moss hover:text-ink" onClick={logout}>Sign out</button>
      ) : (
        user === null && <NavLink to="/account" className={link}>Sign in</NavLink>
      )}
    </header>
  );
}
