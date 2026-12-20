import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Sidebar, type NavItem } from '../components/navigation/Sidebar';
import { Navbar } from '../components/navigation/Navbar';
import { Dialog } from '../components/ui/Dialog';
import { useAuth } from '../hooks/useAuth';

interface PortalLayoutProps {
  title: string;
  portalLabel: string;
  navItems: NavItem[];
  showMobileBottomBar?: boolean;
}

export function PortalLayout({
  title,
  portalLabel,
  navItems,
  showMobileBottomBar = false,
}: PortalLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleConfirmLogout = () => {
    logout();
    setLogoutOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0c] text-white">
      <Sidebar
        title={title}
        items={navItems}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogoutClick={() => {
          setMobileOpen(false);
          setLogoutOpen(true);
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          portalLabel={portalLabel}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main
          className={`mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 ${
            showMobileBottomBar ? 'pb-24 md:pb-8' : 'pb-8'
          }`}
        >
          <Outlet />
        </main>
      </div>

      {showMobileBottomBar && (
        <nav
          className="fixed bottom-3 left-3 right-3 z-40 flex justify-around rounded-2xl border border-white/10 bg-[#141418]/95 p-1.5 shadow-2xl backdrop-blur-md md:hidden"
          aria-label="Mobile bottom navigation"
        >
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#f5d7a1]/15 text-[#f5d7a1]'
                    : 'text-neutral-400 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      )}

      <Dialog
        open={logoutOpen}
        title="Logout"
        description="Are you sure you want to sign out of your account?"
        confirmLabel="Logout"
        confirmVariant="danger"
        onConfirm={handleConfirmLogout}
        onClose={() => setLogoutOpen(false)}
      />
    </div>
  );
}
