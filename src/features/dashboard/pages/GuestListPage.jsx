import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGuests } from '../../../shared/hooks/useGuests.js';
export default function GuestListPage() {
  const { guests, loading, error } = useGuests();
  const [query,setQuery]=useState(''); const [filter,setFilter]=useState('all');
  const rows=useMemo(()=>guests.filter(g=>(`${g.full_name} ${g.email||''} ${g.phone||''}`).toLowerCase().includes(query.toLowerCase()) && (filter==='all'||(filter==='yes'&&g.attending)||(filter==='no'&&!g.attending))),[guests,query,filter]);
  function exportCsv() {
    const cols=['full_name','email','phone','attending','party_size','meal','dietary','message','created_at'];
    const csv=[cols.join(','),...rows.map(r=>cols.map(k=>`"${String(r[k]??'').replaceAll('"','""')}"`).join(','))].join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); const a=document.createElement('a'); a.href=url; a.download='sherry-and-rexie-guests.csv'; a.click(); URL.revokeObjectURL(url);
  }
  return <div className="page-wrap"><div className="page-heading"><div><p className="eyebrow">RESPONSES</p><h1>Guest list</h1><p className="muted">All submitted RSVP responses in one place.</p></div><button className="button button-dark" onClick={exportCsv} disabled={!guests.length}>Export CSV ↓</button></div>
    <div className="table-toolbar"><input placeholder="Search guests…" value={query} onChange={e=>setQuery(e.target.value)}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All responses</option><option value="yes">Attending</option><option value="no">Declined</option></select><span>{rows.length} responses</span></div>
    {error&&<p className="error-text">{error}</p>}
    <div className="table-wrap"><table><thead><tr><th>Guest</th><th>Contact</th><th>Attendance</th><th>Party size</th><th>Meal</th><th>Message</th></tr></thead><tbody>
      {loading?<tr><td colSpan="6">Loading guest responses…</td></tr>:rows.length===0?<tr><td colSpan="6" className="empty-cell">No RSVP responses found.</td></tr>:rows.map(g=><tr key={g.id}><td><b>{g.full_name}</b><small>{new Date(g.created_at).toLocaleDateString()}</small></td><td>{g.email||'—'}<small>{g.phone||''}</small></td><td><span className={`pill ${g.attending?'pill-yes':'pill-no'}`}>{g.attending?'Attending':'Declined'}</span></td><td>{g.party_size||0}</td><td>{g.meal||'—'}{g.dietary&&<small>{g.dietary}</small>}</td><td>{g.message||'—'}</td></tr>)}
    </tbody></table></div><Link className="back-inline" to="/dashboard">← Dashboard</Link>
  </div>;
}
