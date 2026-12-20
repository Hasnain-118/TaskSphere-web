import './App.css'
import './theme.css'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { DemoProvider } from './context/DemoContext'
import { useDemo } from './context/useDemo'
import AppLayout from './components/layout/AppLayout'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const TasksPage = lazy(() => import('./pages/TasksPage'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))
const BoardPage = lazy(() => import('./pages/BoardPage'))
const TaskDetailPage = lazy(() => import('./pages/TaskDetailPage'))
const WorkspacesPage = lazy(() => import('./pages/WorkspacesPage').then((module) => ({ default: module.WorkspacesPage })))
const WorkspaceDetailPage = lazy(() => import('./pages/WorkspacesPage').then((module) => ({ default: module.WorkspaceDetailPage })))
const MembersPage = lazy(() => import('./pages/MembersPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const LoginPage = lazy(() => import('./pages/AuthPage').then((module) => ({ default: () => <module.AuthPage mode="login" /> })))
const RegisterPage = lazy(() => import('./pages/AuthPage').then((module) => ({ default: () => <module.AuthPage mode="register" /> })))

function ProtectedRoute() {
  const { data, isDataReady } = useDemo()
  const location = useLocation()
  if (!isDataReady) return <div className="route-loading" role="status"><span className="loading-mark" />Connecting your workspace…</div>
  return data.currentUserId ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

function HomeRedirect() {
  const { data } = useDemo()
  return <Navigate to={data.currentUserId ? '/app' : '/login'} replace />
}

function AppRoutes() {
  return <Suspense fallback={<div className="route-loading" role="status"><span className="loading-mark" />Gathering your workspace…</div>}><Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="tasks/:taskId" element={<TaskDetailPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:projectId" element={<ProjectDetailPage />} />
        <Route path="projects/:projectId/board" element={<BoardPage />} />
        <Route path="workspaces" element={<WorkspacesPage />} />
        <Route path="workspaces/:workspaceId" element={<WorkspaceDetailPage />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>
    </Route>
    <Route path="*" element={<HomeRedirect />} />
  </Routes></Suspense>
}

export default function App() {
  return <DemoProvider><BrowserRouter><AppRoutes /></BrowserRouter></DemoProvider>
}
