import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import GuruLogin from './pages/auth/GuruLogin';

// Guru pages
import GuruDashboard from './pages/guru/Dashboard';
import GuruMateri from './pages/guru/Materi';
import GuruKuis from './pages/guru/Kuis';
import GuruTugas from './pages/guru/Tugas';
import GuruNilai from './pages/guru/Nilai';

// Siswa pages
import SiswaDashboard from './pages/siswa/Dashboard';
import SiswaMateri from './pages/siswa/Materi';
import SiswaKuis from './pages/siswa/Kuis';
import SiswaTugas from './pages/siswa/Tugas';
import SiswaNilai from './pages/siswa/Nilai';

function RootRedirect() {
  const { currentUser, userProfile, loading } = useAuth();
  if (loading) return null;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (userProfile?.role === 'guru') return <Navigate to="/guru/dashboard" replace />;
  if (userProfile?.role === 'siswa') return <Navigate to="/siswa/dashboard" replace />;
  return <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/guru/login" element={<GuruLogin />} />

      {/* Guru routes */}
      <Route
        path="/guru/dashboard"
        element={<ProtectedRoute role="guru"><GuruDashboard /></ProtectedRoute>}
      />
      <Route
        path="/guru/materi"
        element={<ProtectedRoute role="guru"><GuruMateri /></ProtectedRoute>}
      />
      <Route
        path="/guru/kuis"
        element={<ProtectedRoute role="guru"><GuruKuis /></ProtectedRoute>}
      />
      <Route
        path="/guru/tugas"
        element={<ProtectedRoute role="guru"><GuruTugas /></ProtectedRoute>}
      />
      <Route
        path="/guru/nilai"
        element={<ProtectedRoute role="guru"><GuruNilai /></ProtectedRoute>}
      />

      {/* Siswa routes */}
      <Route
        path="/siswa/dashboard"
        element={<ProtectedRoute role="siswa"><SiswaDashboard /></ProtectedRoute>}
      />
      <Route
        path="/siswa/materi"
        element={<ProtectedRoute role="siswa"><SiswaMateri /></ProtectedRoute>}
      />
      <Route
        path="/siswa/kuis"
        element={<ProtectedRoute role="siswa"><SiswaKuis /></ProtectedRoute>}
      />
      <Route
        path="/siswa/tugas"
        element={<ProtectedRoute role="siswa"><SiswaTugas /></ProtectedRoute>}
      />
      <Route
        path="/siswa/nilai"
        element={<ProtectedRoute role="siswa"><SiswaNilai /></ProtectedRoute>}
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
