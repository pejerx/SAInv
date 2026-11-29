import { useCallback, useEffect, useRef, useState } from 'react'
import { useInvitation } from '../../../shared/hooks/useInvitation.js'

// Holds unsaved edits for the invitation editor.
//   value   – what the editor shows (the draft if there is one, otherwise the saved content)
//   set     – set('title', 'x')                 -> top-level field
//   setIn   – setIn('venue', 'name', 'x')       -> field inside an object
//   publish – saves the draft (Supabase, or this browser in demo mode)
//   status  – 'idle' | 'saving' | 'saved' | 'error'
export function useDraft() {
  const { content, saveContent } = useInvitation()
  const [draft, setDraft] = useState(null) // null = no unsaved edits
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const value = draft ?? content
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(content)

  const set = useCallback((key, next) => {
    setDraft((d) => ({ ...(d ?? content), [key]: next }))
    setStatus((s) => (s === 'saving' ? s : 'idle'))
  }, [content])

  const setIn = useCallback((section, key, next) => {
    setDraft((d) => {
      const base = d ?? content
      return { ...base, [section]: { ...base[section], [key]: next } }
    })
    setStatus((s) => (s === 'saving' ? s : 'idle'))
  }, [content])

  const publish = useCallback(async () => {
    if (draft === null) return
    setStatus('saving')
    setError('')
    try {
      await saveContent(draft)
      setDraft(null)
      setStatus('saved')
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setStatus('idle'), 2500)
    } catch (e) {
      setError(e?.message || 'Could not save your changes. Please try again.')
      setStatus('error')
    }
  }, [draft, saveContent])

  return { value, set, setIn, publish, status, error, dirty }
}
