import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import all your pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Quiz from './pages/Quiz';
import Progress from './pages/Progress';
import Recommendations from './pages/Recommendations';
import Notifications from './pages/Notifications';
import ForgotPassword from './pages/ForgotPassword';
import Admin from './pages/Admin';
import UserManagement from './pages/UserManagement';
import AdminDashboard from './pages/admin/AdminDashboard';
import AuditLog from './pages/admin/AuditLog';
import Feedback from './pages/admin/Feedback';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';

// Import Context Providers
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// ============================================
// CREATE THE ROUTER WITH ALL YOUR ROUTES
// This is the NEW way that supports useBlocker
// ============================================
const router = createBrowserRouter([
  {
    path: '/',
    element: <Dashboard />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/quiz',
    element: <Quiz />,
  },
  {
    path: '/progress',
    element: <Progress />,
  },
  {
    path: '/recommendations',
    element: <Recommendations />,
  },
  {
    path: '/notifications',
    element: <Notifications />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
  },
  // Admin Routes
  {
    path: '/admin',
    element: <Admin />,
  },
  {
    path: '/admin/users',
    element: <UserManagement />,
  },
  {
    path: '/admin/dashboard',
    element: <AdminDashboard />,
  },
  {
    path: '/admin/audit',
    element: <AuditLog />,
  },
  {
    path: '/admin/feedback',
    element: <Feedback />,
  },
  {
    path: '/admin/reports',
    element: <Reports />,
  },
  {
    path: '/admin/settings',
    element: <Settings />,
  },
]);

// ============================================
// APP COMPONENT
// ============================================
function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        {/* RouterProvider replaces BrowserRouter + Routes */}
        <RouterProvider router={router} />
        
        {/* Toast notifications */}
        <ToastContainer 
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;