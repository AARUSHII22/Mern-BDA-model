import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import PrivateRoute    from './components/PrivateRoute';

// Layout
import Layout from './components/Layout';

// Pages
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads     from './pages/Leads';
import Pipeline  from './pages/Pipeline';
import Deals     from './pages/Deals';
import Reports   from './pages/Reports';
import Team      from './pages/Team';
import NotFound  from './pages/NotFound';

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{ duration: 3000 }}
      />

      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Protected layout shell */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          {/* Standard protected pages */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="leads"     element={<Leads />} />
          <Route path="pipeline"  element={<Pipeline />} />
          <Route path="deals"     element={<Deals />} />

          {/* Admin-only pages */}
          <Route
            path="reports"
            element={
              <PrivateRoute adminOnly>
                <Reports />
              </PrivateRoute>
            }
          />
          <Route
            path="team"
            element={
              <PrivateRoute adminOnly>
                <Team />
              </PrivateRoute>
            }
          />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
