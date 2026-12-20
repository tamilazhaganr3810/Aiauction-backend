import { NavLink } from 'react-router-dom';
import { Gavel, LogOut, X, type LucideIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

interface SidebarProps {
  title: string;
  items: NavItem[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogoutClick: () => void;
}

export function Sidebar({
  title,
  items,
  mobileOpen,
  onCloseMobile,
  onLogoutClick,
}: SidebarProps) {
  const { user } = useAuth();

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-7 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f5d7a1] text-neutral-950 shadow-sm">
              <Gavel className="h-4 w-4" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-white">
              {title}
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
          Navigation
        </div>

        <nav className="space-y-1" aria-label="Sidebar navigation">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-[#f5d7a1] font-semibold text-neutral-950 shadow-sm'
                    : 'font-medium text-neutral-400 hover:bg-white/[0.05] hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/[0.07] pt-3">
        {user && (
          <div className="px-3 py-1">
            <div className="truncate text-xs font-medium text-neutral-300">{user.name}</div>
            <div className="truncate text-[11px] text-neutral-500">{user.email}</div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogoutClick}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-400 transition-colors hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#0f0f13] lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="animate-slide-in-left relative z-10 w-72 max-w-[82vw] border-r border-white/10 bg-[#0f0f13] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
