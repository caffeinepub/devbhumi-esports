import { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { usePortalSession } from '../../hooks/usePortalSession';
import { Navigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  requireAdmin?: boolean;
  requireVip?: boolean;
  requirePortal?: 'admin' | 'user' | 'vip';
}

export default function ProtectedRoute({
  children,
  requireAuth = false,
  requireAdmin = false,
  requireVip = false,
  requirePortal,
}: ProtectedRouteProps) {
  const { isAuthenticated } = useAuth();
  const { isAdmin, isVIP, isLoading } = useCurrentUser();
  const { isPortalVerified } = usePortalSession();

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/" />;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return <AccessDeniedScreen message="Admin access required" />;
  }

  if (requireVip && !isVIP) {
    return <AccessDeniedScreen message="VIP membership required" />;
  }

  if (requirePortal && !isPortalVerified(requirePortal)) {
    return <Navigate to="/portal" />;
  }

  return <>{children}</>;
}

function AccessDeniedScreen({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <ShieldAlert className="h-6 w-6" />
            <CardTitle>Access Denied</CardTitle>
          </div>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            You don't have permission to access this area. Please contact an administrator if you believe this is an error.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
