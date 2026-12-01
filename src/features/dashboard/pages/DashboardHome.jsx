import { Link } from 'react-router-dom';
import { useGuests } from '../../../shared/hooks/useGuests.js';
import { useInvitation } from '../../../shared/hooks/useInvitation.js';
import { groupParties } from '../../../shared/utils/parties.js';
export default function DashboardHome() {
  const { guests, loading } = useGuests();
  const { content } = useInvitation();
  // One response = one RSVP (a party can hold several guests).
  const parties = groupParties(guests);
  const accepted = parties.filter(p=>p.attending).length;
  const headcount = parties.reduce((sum,p)=>sum + p.size,0);
  const stats = [['Guests attending',headcount],['Responses received',parties.length],['Accepted',accepted],['Declined',parties.length-accepted]];
  return <div className="page-wrap">
    <div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>Good day, Sherry & Rexie</h1><p className="muted">Here’s what’s happening with your celebration.</p></div><Link to="/invitation" className="your-existing-button-class">VIEW INVITATION</Link></div>
    <section className="stats-grid">{stats.map(([label,value],i)=><article className={`stat-card ${i===0?'stat-featured':''}`} key={label}><span>{label}</span><strong>{loading?'—':value}</strong><small>{i===0?'Including additional guests':'Based on submitted RSVPs'}</small></article>)}</section>
    <section className="dashboard-section"><div className="section-title"><div><p className="eyebrow">QUICK ACTIONS</p><h2>Manage your celebration</h2></div></div>
      <div className="action-grid">
        <article className="action-card"><span className="action-icon">☷</span><h3>Guest list</h3><p>Review responses, attendance and guest details.</p><Link to="/dashboard/guests" className="button button-outline">View guest list →</Link></article>
        <article className="action-card"><span className="action-icon">✉</span><h3>RSVP customization</h3><p>Choose the questions and wording guests see.</p><Link to="/dashboard/rsvp" className="button button-outline">Customize RSVP →</Link></article>
        <article className="action-card"><span className="action-icon">✧</span><h3>Digital invitation</h3><p>Update names, photos, schedule, venue and story.</p><Link to="/dashboard/invitation" className="button button-dark">Continue editing invitation →</Link></article>
      </div>
    </section>
    <div className="dashboard-note"><span>✦</span><div><b>{content.nameOne} & {content.nameTwo}</b><p>{content.dateLabel} · {content.venue.name}</p></div><Link to="/dashboard/invitation">Edit event details →</Link></div>
  </div>;
}
