import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import TabsLayout from "./components/layout/TabsLayout";
import { LEGACY, TABS } from "./config/nav";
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
import CalendarPage from "./pages/CalendarPage";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Notes from "./pages/Notes";
import Memory from "./pages/Memory";
import Recap from "./pages/Recap";
import Targets from "./pages/Targets";
import AskPage from "./pages/AskPage";
import Workspaces from "./pages/Workspaces";
import WorkspaceDetail from "./pages/WorkspaceDetail";
import Notifications from "./pages/Notifications";
import Templates from "./pages/Templates";
import Settings from "./pages/Settings";
import AdminCategories from "./pages/AdminCategories";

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

          <Route element={<TabsLayout tabs={TABS.activities} id="activities" />}>
            <Route path="/activities" element={<ActivityList />} />
            <Route path="/activities/calendar" element={<CalendarPage />} />
            <Route path="/activities/projects" element={<Projects />} />
          </Route>
          <Route path="/activities/new" element={<ActivityCreate />} />
          <Route path="/activities/:id" element={<ActivityDetail />} />
          <Route path="/projects/:prid" element={<ProjectDetail />} />

          <Route element={<TabsLayout tabs={TABS.notes} id="notes" />}>
            <Route path="/notes" element={<Notes />} />
            <Route path="/notes/memory" element={<Memory />} />
          </Route>

          <Route element={<TabsLayout tabs={TABS.insight} id="insight" />}>
            <Route path="/insight" element={<Recap />} />
            <Route path="/insight/targets" element={<Targets />} />
            <Route path="/insight/ask" element={<AskPage />} />
          </Route>

          <Route path="/together" element={<Workspaces />} />
          <Route path="/together/:wid" element={<WorkspaceDetail />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin/categories" element={<AdminCategories />} />

          {LEGACY.map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}