import { lazy, Suspense, type ReactElement } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  Home,
  Search,
  Bell,
  MessageSquare,
  User as UserIcon,
  LayoutDashboard,
  Package,
  Users,
  HeartHandshake,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AuthLayout } from '../layouts/AuthLayout';
import { PortalLayout } from '../layouts/PortalLayout';
import { Skeleton } from '../components/ui';
import type { NavItem } from '../components/navigation/Sidebar';

const LoginPage = lazy(() => import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);

const UserDashboardPage = lazy(() =>
  import('../pages/user/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage }))
);
const SearchPage = lazy(() => import('../pages/user/SearchPage').then((m) => ({ default: m.SearchPage })));
const AuctionDetailsPage = lazy(() =>
  import('../pages/user/AuctionDetailsPage').then((m) => ({ default: m.AuctionDetailsPage }))
);
const NotificationsPage = lazy(() =>
  import('../pages/user/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const FeedbackPage = lazy(() => import('../pages/user/FeedbackPage').then((m) => ({ default: m.FeedbackPage })));
const ProfilePage = lazy(() => import('../pages/user/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SubscriptionPage = lazy(() =>
  import('../pages/user/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage }))
);

const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminManageAuctionsPage = lazy(() =>
  import('../pages/admin/AdminManageAuctionsPage').then((m) => ({
    default: m.AdminManageAuctionsPage,
  }))
);
const AdminAddAuctionPage = lazy(() =>
  import('../pages/admin/AdminAddAuctionPage').then((m) => ({ default: m.AdminAddAuctionPage }))
);
const AdminEditAuctionPage = lazy(() =>
  import('../pages/admin/AdminEditAuctionPage').then((m) => ({ default: m.AdminEditAuctionPage }))
);
const AdminManageUsersPage = lazy(() =>
  import('../pages/admin/AdminManageUsersPage').then((m) => ({ default: m.AdminManageUsersPage }))
);
const AdminManageNotificationsPage = lazy(() =>
  import('../pages/admin/AdminManageNotificationsPage').then((m) => ({
    default: m.AdminManageNotificationsPage,
  }))
);
const AdminViewFeedbackPage = lazy(() =>
  import('../pages/admin/AdminViewFeedbackPage').then((m) => ({ default: m.AdminViewFeedbackPage }))
);
const UserInterests = lazy(() =>
  import('../pages/admin/UserInterests').then((m) => ({ default: m.UserInterests }))
);

const USER_NAV: NavItem[] = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/notifications', label: 'Alerts', icon: Bell },
  { to: '/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/profile', label: 'Profile', icon: UserIcon },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/auctions', label: 'Auctions', icon: Package },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/user-interests', label: 'User Interests', icon: HeartHandshake },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
];

function RouteFallback() {
  return (
    <div className="space-y-4 p-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

function GuestOnly({ children }: { children: ReactElement }) {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
  }
  return children;
}

function RequireRole({
  role,
  children,
}: {
  role: 'user' | 'admin' | 'any';
  children: ReactElement;
}) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role !== 'any' && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
  }
  return children;
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          {/* Auth Routes */}
          <Route
            element={
              <GuestOnly>
                <AuthLayout />
              </GuestOnly>
            }
          >
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* User Portal */}
          <Route
            element={
              <RequireRole role="user">
                <PortalLayout
                  title="AI Auction"
                  portalLabel="User Portal"
                  navItems={USER_NAV}
                  showMobileBottomBar
                />
              </RequireRole>
            }
          >
            <Route path="/home" element={<UserDashboardPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          {/* Shared Auction Details */}
          <Route
            path="/auctions/:id"
            element={
              <RequireRole role="any">
                <AuctionDetailsPage />
              </RequireRole>
            }
          />
          <Route
            path="/premium"
            element={
              <RequireRole role="any">
                <SubscriptionPage />
              </RequireRole>
            }
          />

          {/* Admin Portal */}
          <Route
            path="/admin"
            element={
              <RequireRole role="admin">
                <PortalLayout
                  title="AI Auction Admin"
                  portalLabel="Admin Console"
                  navItems={ADMIN_NAV}
                />
              </RequireRole>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="auctions" element={<AdminManageAuctionsPage />} />
            <Route path="auctions/new" element={<AdminAddAuctionPage />} />
            <Route path="auctions/:id/edit" element={<AdminEditAuctionPage />} />
            <Route path="users" element={<AdminManageUsersPage />} />
            <Route path="user-interests" element={<UserInterests />} />
            <Route path="notifications" element={<AdminManageNotificationsPage />} />
            <Route path="feedback" element={<AdminViewFeedbackPage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
