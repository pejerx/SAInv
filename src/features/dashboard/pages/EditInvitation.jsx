import { useDraft } from '../hooks/useDraft.js'
import Field from '../components/Field.jsx'
import ListEditor from '../components/ListEditor.jsx'
import InvitationView from '../../invitation/components/InvitationView.jsx'
import { isAttire } from '../../../shared/utils/defaults.js'

// Colour pickers for "Attire Colors" (add, change, remove).
function ColorList({ colors, onChange }) {
  return (
    <div className="field">
      <span className="field-label">Attire colors</span>
      <div className="color-list">
        {colors.map((color, i) => (
          <div className="color-chip" key={i}>
            <input type="color" value={color || '#000000'} aria-label={`Attire color ${i + 1}`}
              onChange={(e) => onChange(colors.map((x, j) => (j === i ? e.target.value : x)))} />
            <button type="button" className="icon-btn danger" aria-label={`Remove attire color ${i + 1}`}
              onClick={() => onChange(colors.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...colors, '#f4c2b0'])}>+ Add color</button>
      </div>
    </div>
  )
}

export default function EditInvitation() {
  const { value: c, set, setIn, publish, status, error, dirty } = useDraft()

  // "Getting there" keeps the attire entry together with the routes; it is edited under Event Details.
  const attire = c.gettingThere.filter(isAttire)
  const routes = c.gettingThere.filter((route) => !isAttire(route))
  const setAttire = (key, value) => {
    const first = attire[0] || { label: 'Attire', title: '', text: '' }
    set('gettingThere', [{ ...first, [key]: value }, ...attire.slice(1), ...routes])
  }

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
      <h3>Colors</h3><div className="colors">
        <Field label="Background" type="color" value={c.theme.bg} onChange={(v) => setIn('theme', 'bg', v)} />
        <Field label="Text" type="color" value={c.theme.text} onChange={(v) => setIn('theme', 'text', v)} />
        <Field label="Accent" type="color" value={c.theme.accent} onChange={(v) => setIn('theme', 'accent', v)} />
      </div>
      <h3>Photos (moving images)</h3>
      <Field label="Image URLs — one per line" multiline value={c.images.join('\n')} onChange={(v) => set('images', v.split('\n').map((x) => x.trim()).filter(Boolean))} hint="Photos in the website's public folder are written like /1.png. You can also paste a full image link (https://…)." />
      <h3>Event Details</h3>
      <Field label="Names on the card" value={c.ticket.line1} onChange={(v) => setIn('ticket', 'line1', v)} />
      <Field label="Small line above the title" value={c.ticket.intro} onChange={(v) => setIn('ticket', 'intro', v)} />
      <Field label="Big title" value={c.ticket.line2} onChange={(v) => setIn('ticket', 'line2', v)} />
      <Field label="Invitation text" multiline value={c.ticket.line3} onChange={(v) => setIn('ticket', 'line3', v)} />
      <Field label="Event date" value={c.scheduleDate} onChange={(v) => set('scheduleDate', v)} hint="Shown on the card and used by the countdown. Write it like: December 21, 2026" />
      <Field label="Event time" value={c.eventTime} onChange={(v) => set('eventTime', v)} hint="Shown on the card exactly as typed, e.g. 11:00 AM – 3:00 PM. It does not change when you edit the Schedule." />
      <p className="field-hint">The venue name and address on the card come from the Venue section below.</p>
      <Field label="Attire" value={attire[0]?.title} onChange={(v) => setAttire('title', v)} />
      <Field label="Attire details" value={attire[0]?.text} onChange={(v) => setAttire('text', v)} />
      <ColorList colors={c.attireColors || []} onChange={(v) => set('attireColors', v)} />
      <h3>Schedule</h3>
      <ListEditor title="Programme" items={c.schedule} onChange={(v) => set('schedule', v)} blank={{ time: '', title: '', description: '' }} fields={[{ key: 'time', label: 'Time' }, { key: 'title', label: 'Title' }, { key: 'description', label: 'Description', multiline: true }]} />
      <h3>Venue</h3>
      <Field label="Venue name" value={c.venue.name} onChange={(v) => setIn('venue', 'name', v)} />
      <Field label="Address" multiline value={c.venue.address} onChange={(v) => setIn('venue', 'address', v)} />
      <Field label="Google Maps link" value={c.venue.mapUrl} onChange={(v) => setIn('venue', 'mapUrl', v)} />
      <h3>Getting there</h3>
      <ListEditor title="Routes" items={routes} onChange={(v) => set('gettingThere', [...attire, ...v])} blank={{ label: '', title: '', text: '' }} fields={[{ key: 'label', label: 'Small label' }, { key: 'title', label: 'Title' }, { key: 'text', label: 'Details', multiline: true }]} />
      <h3>FAQ</h3>
      <Field label="Section title" value={c.faqTitle} onChange={(v) => set('faqTitle', v)} />
      <Field label="Intro" multiline value={c.faqIntro} onChange={(v) => set('faqIntro', v)} />
      <ListEditor title="Questions" items={c.faqs} onChange={(v) => set('faqs', v)} blank={{ q: '', a: '' }} fields={[{ key: 'q', label: 'Question' }, { key: 'a', label: 'Answer', multiline: true }]} />
      <h3>Share photos</h3>
      <Field label="Title" value={c.photoShare.title} onChange={(v) => setIn('photoShare', 'title', v)} />
      <Field label="Text" multiline value={c.photoShare.text} onChange={(v) => setIn('photoShare', 'text', v)} />
      <Field label="Button label" value={c.photoShare.linkLabel} onChange={(v) => setIn('photoShare', 'linkLabel', v)} />
      <Field label="Album link" value={c.photoShare.url} onChange={(v) => setIn('photoShare', 'url', v)} />
      <h3>Love story</h3>
      <Field label="Title" value={c.story.title} onChange={(v) => setIn('story', 'title', v)} />
      <Field label="Story" multiline value={c.story.text} onChange={(v) => setIn('story', 'text', v)} />
    </div><div className="preview-frame"><InvitationView content={c} /></div></div>
  </>
}
