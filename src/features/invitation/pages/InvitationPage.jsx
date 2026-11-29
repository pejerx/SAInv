import { useInvitation } from '../../../shared/hooks/useInvitation.js'
import InvitationView from '../components/InvitationView.jsx'

export default function InvitationPage() {
  const { content, loading } = useInvitation()
  if (loading) return <div className="screen-loader">Preparing your invitation…</div>
  return <InvitationView content={content} />
}
