import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout({ children, title, hideHeader = false }) {
  const { userProfile } = useAuth();
  const role = userProfile?.role;

  return (
    <div className="min-h-screen bg-[#F8F8F7] text-neutral-900 flex font-sans">
      {/* Sidebar - desktop */}
      <Sidebar role={role} />

      {/* Main content area */}
      <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {!hideHeader && <Header title={title} />}
          {children}
        </div>
      </main>

      {/* Bottom nav - mobile */}
      <BottomNav role={role} />
    </div>
  );
}