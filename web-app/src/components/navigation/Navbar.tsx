import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronRight, Menu, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { resolveProfileImageUrl } from '../../utils/formatters';

interface NavbarProps {
  portalLabel: string;
  onOpenMobileMenu: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/home': 'Explore Auctions',
  '/search': 'AI & Text Search',
  '/notifications': 'Alerts',
  '/feedback': 'Feedback',
  '/profile': 'Profile',
  '/admin': 'Overview',
  '/admin/auctions': 'Auctions',
  '/admin/auctions/new': 'Add Auction',
  '/admin/users': 'Users',
  '/admin/notifications': 'Notifications',
  '/admin/feedback': 'Feedback',
};

function getPageLabel(pathname: string): string {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  if (pathname.endsWith('/edit')) return 'Edit Auction';
  if (pathname.startsWith('/auctions/')) return 'Auction Details';
  return '';
}

export function Navbar({ portalLabel, onOpenMobileMenu }: NavbarProps) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [imgErr, setImgErr] = useState(false);

  const pageLabel = getPageLabel(pathname);
  const avatarUrl = resolveProfileImageUrl(user?.profile_image);
  const initials = (user?.name || (user?.role === 'admin' ? 'A' : 'U'))
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090b]/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-white/10 bg-[#141418] p-2 text-neutral-300 transition-colors hover:border-white/20 hover:text-white lg:hidden cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className="hidden text-neutral-500 sm:inline">{portalLabel}</span>
            {pageLabel && (
              <>
                <ChevronRight className="hidden h-3.5 w-3.5 text-neutral-600 sm:inline" />
                <span className="truncate font-medium text-neutral-200">{pageLabel}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden text-right sm:block">
            <div className="max-w-[160px] truncate text-sm font-medium text-white">
              {user?.name || (user?.role === 'admin' ? 'System Admin' : 'Guest')}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-neutral-500">
              {user?.role || 'visitor'}
            </div>
          </div>

          <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#f5d7a1]/35 bg-[#1b1b22] text-xs font-semibold text-[#f5d7a1]">
            {avatarUrl && !imgErr ? (
              <img
                src={avatarUrl}
                alt={user?.name || 'Profile'}
                onError={() => setImgErr(true)}
                className="h-full w-full object-cover"
              />
            ) : user?.name ? (
              <span>{initials}</span>
            ) : (
              <UserIcon className="h-4 w-4" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
