import { useState } from 'react';
import { database } from '../../../../backend/services/database.js';
export default function RsvpForm({ config }) {
  const [form,setForm]=useState({full_name:'',email:'',phone:'',attending:'yes',party_size:1,meal:'',dietary:'',message:''});
  const [status,setStatus]=useState('idle'); const [error,setError]=useState('');
  const set=(key,value)=>setForm(old=>({...old,[key]:value}));
  if(!config.open) return <div className="rsvp-card"><h2>RSVP</h2><p>{config.closedMessage}</p></div>;
  if(status==='done') return <div className="rsvp-card success-card"><span className="success-mark">✓</span><h2>{config.successTitle}</h2><p>{config.successMessage}</p></div>;
  const attending=form.attending==='yes';
  async function submit(e){
    e.preventDefault();setError('');
    if(!form.full_name.trim())return setError('Please enter your name.');
    if(config.askEmail&&config.requireEmail&&!form.email.trim())return setError('Please enter your email.');
    if(config.askEmail&&form.email&&!/^\S+@\S+\.\S+$/.test(form.email))return setError('Please enter a valid email address.');
    if(config.askPhone&&config.requirePhone&&!form.phone.trim())return setError('Please enter your phone number.');
    setStatus('sending');
    try{await database.addGuest({full_name:form.full_name.trim(),email:config.askEmail?form.email.trim()||null:null,phone:config.askPhone?form.phone.trim()||null:null,attending,party_size:attending?(config.askPartySize?Math.min(Number(form.party_size),Number(config.maxPartySize)||1):1):0,meal:attending&&config.askMeal?form.meal:null,dietary:attending&&config.askDietary?form.dietary:null,message:config.askMessage?form.message:null});setStatus('done');}
    catch(err){setStatus('idle');setError(err.message||'Unable to submit your RSVP. Please try again.');}
  }
  return <form className="rsvp-card" onSubmit={submit}><p className="eyebrow">WE HOPE YOU CAN JOIN US</p><h2>{config.title}</h2><p className="rsvp-intro">{config.intro}</p><p className="deadline">{config.deadlineText}</p>
    <label>Full name *<input value={form.full_name} onChange={e=>set('full_name',e.target.value)} required placeholder="Your full name"/></label>
    <div className="form-two">{config.askEmail&&<label>Email {config.requireEmail?'*':''}<input type="email" required={config.requireEmail} value={form.email} onChange={e=>set('email',e.target.value)} placeholder="you@example.com"/></label>}{config.askPhone&&<label>Phone {config.requirePhone?'*':''}<input required={config.requirePhone} value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="Phone number"/></label>}</div>
    <fieldset><legend>Will you be attending?</legend><label className="radio-line"><input type="radio" checked={attending} onChange={()=>set('attending','yes')}/>{config.attendingLabel}</label><label className="radio-line"><input type="radio" checked={!attending} onChange={()=>set('attending','no')}/>{config.declineLabel}</label></fieldset>
    {attending&&config.askPartySize&&<label>Number of guests (including you)<select value={form.party_size} onChange={e=>set('party_size',e.target.value)}>{Array.from({length:Math.max(1,Number(config.maxPartySize)||1)},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select></label>}
    {attending&&config.askMeal&&<label>Meal preference<select value={form.meal} onChange={e=>set('meal',e.target.value)}><option value="">Choose an option</option>{config.mealOptions.filter(Boolean).map(m=><option key={m}>{m}</option>)}</select></label>}
    {attending&&config.askDietary&&<label>Dietary requirements<textarea value={form.dietary} onChange={e=>set('dietary',e.target.value)} placeholder="Allergies or dietary needs (optional)"/></label>}
    {config.askMessage&&<label>Message for the couple<textarea value={form.message} onChange={e=>set('message',e.target.value)} placeholder="Write a little note…"/></label>}
    {error&&<p className="error-text">{error}</p>}<button className="button button-dark full" disabled={status==='sending'}>{status==='sending'?'Sending…':config.submitText}</button>
  </form>;
}
