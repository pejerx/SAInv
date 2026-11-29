import { useState } from 'react'

// One labelled input. onChange receives the new value (a string), not the event.
export default function Field({ label, value, onChange, type = 'text', multiline = false, hint }) {
  // While typing in a textarea we show exactly what was typed. Without this, a field
  // such as "one URL per line" would delete a new empty line as soon as you press Enter.
  const [typing, setTyping] = useState(null)

  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {multiline ? (
        <textarea
          value={typing ?? value ?? ''}
          onChange={(e) => { setTyping(e.target.value); onChange(e.target.value) }}
          onBlur={() => setTyping(null)}
        />
      ) : (
        <input
          type={type}
          value={type === 'color' ? (value || '#000000') : (value ?? '')}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  )
}
