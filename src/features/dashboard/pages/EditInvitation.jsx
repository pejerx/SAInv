import { useDraft } from '../hooks/useDraft.js'
import Field from '../components/Field.jsx'
import ListEditor from '../components/ListEditor.jsx'
import InvitationView from '../../invitation/components/InvitationView.jsx'

export default function EditInvitation() {
  const { value: c, set, setIn, publish, status, error, dirty } = useDraft()
  return <>
    <div className="editor-head"><div><h1 className="dash-h1">Digital Invitation</h1><p className="muted">Edit on the left, see changes live on the right. Save to publish to your guests.</p></div>
      <button className="btn solid" onClick={publish} disabled={!dirty || status === 'saving'}>{status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved ✓' : 'Save changes'}</button>
    </div>
    {status === 'error' && <p className="error">{error}</p>}
    <div className="editor"><div className="panel">
      <h3>Basics</h3>
      <Field label="Top line" value={c.eyebrow} onChange={(v) => set('eyebrow', v)} />
      <Field label="First name" value={c.nameOne} onChange={(v) => set('nameOne', v)} />
      <Field label="Second name" value={c.nameTwo} onChange={(v) => set('nameTwo', v)} />
      <Field label="Subtitle" value={c.subtitle} onChange={(v) => set('subtitle', v)} />
      <Field label="Date (display)" value={c.dateLabel} onChange={(v) => set('dateLabel', v)} />
      <Field label="Ticket code" value={c.ticketCode} onChange={(v) => set('ticketCode', v)} />
      <h3>Colors</h3><div className="colors">
        <Field label="Background" type="color" value={c.theme.bg} onChange={(v) => setIn('theme', 'bg', v)} />
        <Field label="Text" type="color" value={c.theme.text} onChange={(v) => setIn('theme', 'text', v)} />
        <Field label="Accent" type="color" value={c.theme.accent} onChange={(v) => setIn('theme', 'accent', v)} />
      </div>
      <h3>Photos (moving images)</h3>
      <Field label="Image URLs — one per line" multiline value={c.images.join('\n')} onChange={(v) => set('images', v.split('\n').map((x) => x.trim()).filter(Boolean))} hint="Use your own photos: upload to Supabase Storage (public bucket) and paste the URLs here." />
      <h3>Schedule</h3>
      <Field label="Schedule date" value={c.scheduleDate} onChange={(v) => set('scheduleDate', v)} />
      <ListEditor title="Programme" items={c.schedule} onChange={(v) => set('schedule', v)} blank={{ time: '', title: '', description: '' }} fields={[{ key: 'time', label: 'Time' }, { key: 'title', label: 'Title' }, { key: 'description', label: 'Description', multiline: true }]} />
      <h3>Venue</h3>
      <Field label="Venue name" value={c.venue.name} onChange={(v) => setIn('venue', 'name', v)} />
      <Field label="Address" multiline value={c.venue.address} onChange={(v) => setIn('venue', 'address', v)} />
      <Field label="Google Maps link" value={c.venue.mapUrl} onChange={(v) => setIn('venue', 'mapUrl', v)} />
      <h3>Wedding Party</h3>
      <Field label="Section title" value={c.partyTitle} onChange={(v) => set('partyTitle', v)} />
      <Field label="Intro" multiline value={c.partyIntro} onChange={(v) => set('partyIntro', v)} />
      <ListEditor title="People" items={c.party} onChange={(v) => set('party', v)} blank={{ name: '', text: '' }} fields={[{ key: 'name', label: 'Name' }, { key: 'text', label: 'Description', multiline: true }]} />
      <h3>Getting there</h3>
      <ListEditor title="Routes" items={c.gettingThere} onChange={(v) => set('gettingThere', v)} blank={{ label: '', title: '', text: '' }} fields={[{ key: 'label', label: 'Small label' }, { key: 'title', label: 'Title' }, { key: 'text', label: 'Details', multiline: true }]} />
      <h3>FAQ</h3>
      <Field label="Section title" value={c.faqTitle} onChange={(v) => set('faqTitle', v)} />
      <Field label="Intro" multiline value={c.faqIntro} onChange={(v) => set('faqIntro', v)} />
      <ListEditor title="Questions" items={c.faqs} onChange={(v) => set('faqs', v)} blank={{ q: '', a: '' }} fields={[{ key: 'q', label: 'Question' }, { key: 'a', label: 'Answer', multiline: true }]} />
      <h3>Share photos</h3>
      <Field label="Title" value={c.photoShare.title} onChange={(v) => setIn('photoShare', 'title', v)} />
      <Field label="Text" multiline value={c.photoShare.text} onChange={(v) => setIn('photoShare', 'text', v)} />
      <Field label="Button label" value={c.photoShare.linkLabel} onChange={(v) => setIn('photoShare', 'linkLabel', v)} />
      <Field label="Album link" value={c.photoShare.url} onChange={(v) => setIn('photoShare', 'url', v)} />
      <h3>Ticket card</h3>
      <Field label="Top text" value={c.ticket.intro} onChange={(v) => setIn('ticket', 'intro', v)} />
      <Field label="Line 1" value={c.ticket.line1} onChange={(v) => setIn('ticket', 'line1', v)} />
      <Field label="Line 2 (bold)" value={c.ticket.line2} onChange={(v) => setIn('ticket', 'line2', v)} />
      <Field label="Line 3" value={c.ticket.line3} onChange={(v) => setIn('ticket', 'line3', v)} />
      <Field label="Button" value={c.ticket.button} onChange={(v) => setIn('ticket', 'button', v)} />
      <h3>Love story</h3>
      <Field label="Title" value={c.story.title} onChange={(v) => setIn('story', 'title', v)} />
      <Field label="Story" multiline value={c.story.text} onChange={(v) => setIn('story', 'text', v)} />
    </div><div className="preview-frame"><InvitationView content={c} /></div></div>
  </>
}
