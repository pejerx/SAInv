import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/hooks/useAuth.js';
export default function DashboardLayout() {
  const { session, signOut, demo } = useAuth();
  const navigate = useNavigate();
  async function logout() { await signOut(); navigate('/login'); }
  const links = [
    ['/dashboard', '▦', 'Dashboard', true],
    ['/dashboard/rsvp', '✉', 'RSVP customization'],
    ['/dashboard/guests', '☷', 'Guest list'],
    ['/dashboard/invitation', '✧', 'Digital invitation'],
    ['/dashboard/email', '❀', 'Invitation email'],
  ];
  return <div className="dashboard-shell">
    <aside className="sidebar">
      <Link className="brand" to="/home"><span className="brand-mark">S&R</span><span><b>Silver Wedding</b><small>Invitation Studio</small></span></Link>
      <div className="sidebar-label">WORKSPACE</div>
      <nav>{links.map(([to, icon, label, end]) => <NavLink key={to} to={to} end={end} className={({isActive}) => `side-link ${isActive ? 'active' : ''}`}><span>{icon}</span>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom">
        <a className="side-link" href="/invitation" target="_blank" rel="noreferrer"><span>↗</span>Preview invitation</a>
        <Link className="side-link" to="/home"><span>←</span>Back to home</Link>
        {demo ? <p className="demo-note">Demo mode · saved in this browser</p> : <><small className="user-email">{session?.user?.email}</small><button className="side-link side-button" onClick={logout}>↪ Sign out</button></>}
      </div>
    </aside>
    <main className="dashboard-main"><Outlet /></main>
  </div>;
}
