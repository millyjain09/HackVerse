import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/public/Home";
import Login from "../pages/public/Login";
import SignUp from "../pages/public/SignUp";
import Unauthorized from "../pages/public/Unauthorized";
import JudgeInviteAccept from "../pages/public/JudgeInviteAccept";
import AdminDashboard from "../pages/admin/Dashboard";
import JudgeDashboard from "../pages/judge/Dashboard";
import ParticipantDashboard from "../pages/participant/Dashboard";
import Explorer from "../pages/participant/Explorer";
import HackathonDetails from "../pages/participant/HackathonDetails";
import RegistrationFlow from "../pages/participant/RegistrationFlow";
import MyTeams from "../pages/participant/MyTeams";
import TeamWorkspace from "../pages/participant/TeamWorkspace";
import ParticipantSubmissions from "../pages/participant/Submissions";
import ApplicationTracker from "../pages/participant/ApplicationTracker";
import Profile from "../pages/participant/Profile";
import Certificate from "../features/certificates/Certificate";
import AdminLayout from "../layouts/AdminLayoutNew";
import PublicLayout from "../layouts/PublicLayout";
import ParticipantLayout from "../layouts/ParticipantLayout";
import ProtectedRoute from "./ProtectedRoute";
import Hackathons from "../pages/admin/Hackathons";
import Participants from "../pages/admin/Participants";
import Judges from "../pages/admin/Judges";
import Teams from "../pages/admin/Teams";
import Submissions from "../pages/admin/Submissions";
import Announcements from "../pages/admin/Announcements";
import Reports from "../pages/admin/Reports";
import Users from "../pages/admin/Users";
import Roles from "../pages/admin/Roles";
import Settings from "../pages/admin/Settings";

function AppRoutes() {
  return (
    <Routes>
      {/* ================= PUBLIC ROUTES ================= */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/hackathons" element={<Home />} />
        <Route path="/about" element={<Home />} />
        <Route path="/resources" element={<Home />} />
        <Route path="/contact" element={<Home />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/judge-invite/accept" element={<JudgeInviteAccept />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Direct Shortcuts / Redirects */}
      <Route path="/dashboard" element={<Navigate to="/participant/dashboard" replace />} />
      <Route path="/explorer" element={<Navigate to="/participant/explorer" replace />} />
      <Route path="/team" element={<Navigate to="/participant/team" replace />} />
      <Route path="/teams" element={<Navigate to="/participant/team" replace />} />
      <Route path="/submissions" element={<Navigate to="/participant/submissions" replace />} />
      <Route path="/tracker" element={<Navigate to="/participant/tracker" replace />} />
      <Route path="/certificates" element={<Navigate to="/participant/certificates" replace />} />
      <Route path="/profile" element={<Navigate to="/participant/profile" replace />} />

      {/* ================= ADMIN PORTAL ================= */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="hackathons" element={<Hackathons />} />
        <Route path="hackathons/:id" element={<Hackathons />} />
        <Route path="participants" element={<Participants />} />
        <Route path="judges" element={<Judges />} />
        <Route path="teams" element={<Teams />} />
        <Route path="submissions" element={<Submissions />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="reports" element={<Reports />} />
        <Route path="users" element={<Users />} />
        <Route path="roles" element={<Roles />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* ================= JUDGE PORTAL ================= */}
      <Route
        path="/judge/dashboard"
        element={
          <ProtectedRoute allowedRoles={["judge"]}>
            <JudgeDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/judge" element={<Navigate to="/judge/dashboard" replace />} />

      {/* ================= PARTICIPANT PORTAL ================= */}
      <Route
        path="/participant"
        element={
          <ProtectedRoute allowedRoles={["participant"]}>
            <ParticipantLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ParticipantDashboard />} />
        <Route path="dashboard" element={<ParticipantDashboard />} />
        <Route path="explorer" element={<Explorer />} />
        <Route path="hackathon/:id" element={<HackathonDetails />} />
        <Route path="register/:id" element={<RegistrationFlow />} />
        <Route path="team" element={<MyTeams />} />
        <Route path="team/:teamId" element={<TeamWorkspace />} />
        <Route path="submissions" element={<ParticipantSubmissions />} />
        <Route path="tracker" element={<ApplicationTracker />} />
        <Route path="certificates" element={<Certificate />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
