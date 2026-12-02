import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { BackendStatusBadge } from '../common/BackendStatusBadge';

export function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#202020]">
      <Navbar />
      <main className="flex-1">{children || <Outlet />}</main>
      <Footer />
      {import.meta.env.DEV && (
        <div className="fixed bottom-4 right-4 z-50">
          <BackendStatusBadge />
        </div>
      )}
    </div>
  );
}
