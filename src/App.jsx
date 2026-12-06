import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './shared/context/AuthContext.jsx';
import { InvitationProvider } from './shared/context/InvitationContext.jsx';
import { useAuth } from './shared/hooks/useAuth.js';

import HomePage from './features/dashboard/pages/HomePage.jsx';
import LoginPage from './features/dashboard/pages/LoginPage.jsx';
import DashboardLayout from './features/dashboard/components/DashboardLayout.jsx';
import DashboardHome from './features/dashboard/pages/DashboardHome.jsx';
import GuestListPage from './features/dashboard/pages/GuestListPage.jsx';
import EmailInvitePage from './features/dashboard/pages/EmailInvitePage.jsx';
import EditInvitation from './features/dashboard/pages/EditInvitation.jsx';
import RsvpSettingsPage from './features/dashboard/pages/RsvpSettingsPage.jsx';

import InvitationPage from './features/invitation/pages/InvitationPage.jsx';
import InvitationIntro from './features/invitation/components/InvitationIntro.jsx';

function Protected({ children }) {
  const { session, loading, demo } = useAuth();

  if (loading) {
    return <div className="screen-loader">Loading your invitation studio…</div>;
  }

  return demo || session ? children : <Navigate to="/login" replace />;
}

function DashboardRoutes() {
  return (
    <Protected>
      <DashboardLayout />
    </Protected>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <InvitationProvider>
          <Routes>
            {/* Opening animation */}
            <Route path="/" element={<InvitationIntro />} />

            {/* Main homepage */}
            <Route path="/home" element={<HomePage />} />

            {/* Actual digital invitation */}
            <Route path="/invitation" element={<InvitationPage />} />

            {/* Old RSVP link: the RSVP form now lives inside the invitation */}
            <Route path="/rsvp" element={<Navigate to={{ pathname: '/invitation', hash: '#rsvp' }} replace />} />

            {/* Admin login */}
            <Route path="/login" element={<LoginPage />} />

            {/* Admin dashboard */}
            <Route path="/dashboard" element={<DashboardRoutes />}>
              <Route index element={<DashboardHome />} />
              <Route path="guests" element={<GuestListPage />} />
              <Route path="rsvp" element={<RsvpSettingsPage />} />
              <Route path="invitation" element={<EditInvitation />} />
              <Route path="email" element={<EmailInvitePage />} />
            </Route>

            {/* Unknown routes go to homepage, not the intro */}
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </InvitationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
