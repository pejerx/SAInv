import { useEffect } from 'react'
import { useInvitation } from '../../../shared/hooks/useInvitation.js'
import InvitationView from '../components/InvitationView.jsx'

export default function InvitationPage() {
  const { content, loading } = useInvitation()

  // Links such as /invitation#rsvp (the "Confirm My RSVP" button in the email) open at that
  // section. The browser cannot do it by itself because the page appears after loading.
  useEffect(() => {
    if (loading || !window.location.hash) return
    const id = decodeURIComponent(window.location.hash.slice(1))
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [loading])

  if (loading) return <div className="screen-loader">Preparing your invitation…</div>
  return <InvitationView content={content} />
}
