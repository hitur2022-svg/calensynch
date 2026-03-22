import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { OnboardingGuard } from './components/OnboardingGuard';
import { Layout } from './components/Layout';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Deadlines from './pages/Deadlines';
import Exams from './pages/Exams';
import Universities from './pages/Universities';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingGuard>
                <Onboarding />
              </OnboardingGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <OnboardingGuard>
                <Layout>
                  <Outlet />
                </Layout>
              </OnboardingGuard>
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="deadlines" element={<Deadlines />} />
          <Route path="exams" element={<Exams />} />
          <Route path="universities" element={<Universities />} />
        </Route>
      </Routes>
    </Router>
  );
}
