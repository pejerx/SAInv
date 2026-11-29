import { Link } from 'react-router-dom';
import BackButton from '../../../shared/components/BackButton.jsx';
import { useInvitation } from '../../../shared/hooks/useInvitation.js';
import RsvpForm from '../components/RsvpForm.jsx';
import { themeStyle } from '../../../shared/utils/theme.js';
export default function RsvpPage(){
 const {content,rsvp,loading}=useInvitation();
 return <div className="invitation-page" style={themeStyle(content.theme)}><BackButton to="/invitation"/><main className="rsvp-public"><p className="eyebrow">{content.eyebrow}</p><h1>{content.nameOne} <i>&</i> {content.nameTwo}</h1><p className="muted">{content.dateLabel}</p>{loading?<p>Loading…</p>:<RsvpForm config={rsvp}/>}<Link className="back-inline" to="/invitation">← Return to invitation</Link></main></div>;
}
