import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './ui/LoadingSpinner';

/**
 * Wraps a route with authentication + optional role guard.
 * @param {string} role - 'guru' | 'siswa' | undefined (any authenticated user)
 */
export default function ProtectedRoute({ children, role }) {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EDE9FE] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Memuat aplikasi..." />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (role && userProfile?.role !== role) {
    // Redirect to the correct dashboard
    if (userProfile?.role === 'guru') return <Navigate to="/guru/dashboard" replace />;
    if (userProfile?.role === 'siswa') return <Navigate to="/siswa/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
}
