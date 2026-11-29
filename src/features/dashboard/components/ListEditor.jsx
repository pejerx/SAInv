import Field from './Field.jsx'

// Editable list of repeated items (schedule, people, FAQ…).
//   items   – the array being edited
//   blank   – the object used when "Add" is pressed, e.g. { time: '', title: '' }
//   fields  – [{ key, label, multiline? }] one input per key
export default function ListEditor({ title, items = [], onChange, blank, fields }) {
  const update = (index, key, value) =>
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)))
  const remove = (index) => onChange(items.filter((_, i) => i !== index))
  const move = (index, dir) => {
    const target = index + dir
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  return (
    <div className="list-editor">
      <h4 className="list-editor-title">{title}</h4>

      {items.map((item, index) => (
        <div className="list-item" key={index}>
          <div className="list-item-bar">
            <span>{title} · {index + 1}</span>
            <div>
              <button type="button" className="icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">↑</button>
              <button type="button" className="icon-btn" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down">↓</button>
              <button type="button" className="icon-btn danger" onClick={() => remove(index)} aria-label="Remove">Remove</button>
            </div>
          </div>
          {fields.map((f) => (
            <Field
              key={f.key}
              label={f.label}
              multiline={f.multiline}
              value={item[f.key]}
              onChange={(v) => update(index, f.key, v)}
            />
          ))}
        </div>
      ))}

      <button type="button" className="btn" onClick={() => onChange([...items, { ...blank }])}>+ Add</button>
    </div>
  )
}
