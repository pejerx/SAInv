import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInvitation } from '../../../shared/hooks/useInvitation.js';
export default function RsvpSettingsPage(){
 const {rsvp,saveRsvp,loading}=useInvitation(); const [draft,setDraft]=useState(rsvp); const [saved,setSaved]=useState('All changes saved');
 useEffect(()=>setDraft(rsvp),[rsvp]);
 useEffect(()=>{if(loading)return;setSaved('Unsaved changes');const timer=setTimeout(async()=>{try{await saveRsvp(draft);setSaved('All changes saved');}catch{setSaved('Could not save changes');}},700);return()=>clearTimeout(timer);},[draft,loading,saveRsvp]);
 const set=(k,v)=>setDraft(d=>({...d,[k]:v}));
 const toggle=(k)=><label className="toggle-row"><span>{k}</span><input type="checkbox" checked={!!draft[k]} onChange={e=>set(k,e.target.checked)}/></label>;
 const field=(label,key,type='text')=><label>{label}<input type={type} value={draft[key]??''} onChange={e=>set(key,type==='number'?Number(e.target.value):e.target.value)}/></label>;
 return <div className="page-wrap"><div className="page-heading"><div><p className="eyebrow">GUEST EXPERIENCE</p><h1>RSVP customization</h1><p className="muted">Control the form guests see when they respond.</p></div><span className="save-status">{saved}</span></div>
 <div className="settings-layout"><div className="settings-panel">
 <section className="editor-card"><h2>Availability</h2>{toggle('open')}<p className="field-hint">Turn off RSVPs when you are no longer accepting responses.</p>{field('Closed message','closedMessage')}</section>
 <section className="editor-card"><h2>Form wording</h2>{field('Form title','title')}{field('Introduction','intro')}{field('RSVP deadline','deadlineText')}{field('Attending option','attendingLabel')}{field('Declining option','declineLabel')}{field('Submit button','submitText')}</section>
 <section className="editor-card"><h2>Questions to ask</h2>{toggle('askEmail')}{draft.askEmail&&toggle('requireEmail')}{toggle('askPhone')}{draft.askPhone&&toggle('requirePhone')}{toggle('askPartySize')}{draft.askPartySize&&field('Maximum party size','maxPartySize','number')}{toggle('askMeal')}{draft.askMeal&&<label>Meal options (comma separated)<input value={(draft.mealOptions||[]).join(', ')} onChange={e=>set('mealOptions',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))}/></label>}{toggle('askDietary')}{toggle('askMessage')}</section>
 <section className="editor-card"><h2>Confirmation message</h2>{field('Success title','successTitle')}{field('Success message','successMessage')}</section>
 </div><aside className="preview-panel"><p className="eyebrow">LIVE PREVIEW</p><div className="mini-preview"><h2>{draft.title}</h2><p>{draft.intro}</p><div className="preview-line">Full name</div><div className="preview-line">Email address</div><div className="preview-line">○ {draft.attendingLabel}</div><div className="preview-line">○ {draft.declineLabel}</div><button className="button button-dark full" disabled>{draft.submitText}</button></div><Link to="/invitation#rsvp" className="text-link">Open the RSVP on the invitation ↗</Link></aside></div></div>;
}
