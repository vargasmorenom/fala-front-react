import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import LoginForm from './components/LoginForm';
import TasksPage from './pages/TasksPage';

export default function App() {
  const { user, isAuthenticated, loading, initializing, error, login, register, logout, clearError } = useAuth();

  if (initializing) {
    return <div className="state-container"><div className="spinner" /></div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <LoginForm
                onLogin={login}
                onRegister={register}
                loading={loading}
                error={error}
                onClearError={clearError}
              />
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <TasksPage user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
