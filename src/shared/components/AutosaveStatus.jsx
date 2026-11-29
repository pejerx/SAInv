export default function AutosaveStatus({ status }) {
  return <span className={`save-status ${status === 'Saved' ? 'is-saved' : ''}`}>{status}</span>;
}
