import { useNavigate } from 'react-router-dom';
export default function BackButton({ to = '/' }) {
  const navigate = useNavigate();
  return <button className="back-button" type="button" onClick={() => navigate(to)}>← Back to home</button>;
}
