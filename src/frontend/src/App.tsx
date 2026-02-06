import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useCurrentUser } from './hooks/useCurrentUser';
import HomePage from './pages/HomePage';
import TournamentsPage from './pages/TournamentsPage';
import TournamentDetailsPage from './pages/TournamentDetailsPage';
import PortalLoginPage from './pages/PortalLoginPage';
import UserPortalPage from './pages/UserPortalPage';
import VipPortalPage from './pages/VipPortalPage';
import AdminPanelPage from './pages/AdminPanelPage';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

const rootRoute = createRootRoute({
  component: AppLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const tournamentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tournaments',
  component: TournamentsPage,
});

const tournamentDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tournaments/$tournamentId',
  component: TournamentDetailsPage,
});

const portalLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/portal',
  component: PortalLoginPage,
});

const userPortalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/portal/user',
  component: () => (
    <ProtectedRoute requireAuth requirePortal="user">
      <UserPortalPage />
    </ProtectedRoute>
  ),
});

const vipPortalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/portal/vip',
  component: () => (
    <ProtectedRoute requireAuth requirePortal="vip" requireVip>
      <VipPortalPage />
    </ProtectedRoute>
  ),
});

const adminPanelRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <ProtectedRoute requireAuth requirePortal="admin" requireAdmin>
      <AdminPanelPage />
    </ProtectedRoute>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  tournamentsRoute,
  tournamentDetailsRoute,
  portalLoginRoute,
  userPortalRoute,
  vipPortalRoute,
  adminPanelRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  const { identity } = useInternetIdentity();
  const { userProfile, isLoading: profileLoading, isFetched } = useCurrentUser();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <RouterProvider router={router} />
      {showProfileSetup && <ProfileSetupModal />}
      <Toaster />
    </ThemeProvider>
  );
}
