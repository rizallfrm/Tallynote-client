import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import JoinWorkspace from "./pages/JoinWorkspace";
import Legal from "./pages/Legal";
import Dashboard from "./pages/Dashboard";
import ActivityList from "./pages/ActivityList";
import ActivityCreate from "./pages/ActivityCreate";
import ActivityDetail from "./pages/ActivityDetail";
import Recap from "./pages/Recap";
import Settings from "./pages/Settings";
import AdminCategories from "./pages/AdminCategories";
import CalendarPage from "./pages/CalendarPage";
import Targets from "./pages/Targets";
import Templates from "./pages/Templates";
import AskPage from "./pages/AskPage";
import Workspaces from "./pages/Workspaces";
import WorkspaceDetail from "./pages/WorkspaceDetail";
import Notes from "./pages/Notes";
import Memory from "./pages/Memory";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Notifications from "./pages/Notifications";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/join/:token" element={<JoinWorkspace />} />
      <Route path="/privacy" element={<Legal kind="privacy" />} />
      <Route path="/terms" element={<Legal kind="terms" />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/activities" element={<ActivityList />} />
          <Route path="/activities/new" element={<ActivityCreate />} />
          <Route path="/activities/:id" element={<ActivityDetail />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/recap" element={<Recap />} />
          <Route path="/targets" element={<Targets />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/ask" element={<AskPage />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/memory" element={<Memory />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:prid" element={<ProjectDetail />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/together" element={<Workspaces />} />
          <Route path="/together/:wid" element={<WorkspaceDetail />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}