import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../hooks/useAuth';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { usePortalSession } from '../hooks/usePortalSession';
import { useVerifyPortalPassword } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Lock, Shield, Crown, User } from 'lucide-react';
import type { PortalType } from '../backend';

export default function PortalLoginPage() {
  const [portalType, setPortalType] = useState<PortalType | ''>('');
  const [password, setPassword] = useState('');
  
  const { isAuthenticated } = useAuth();
  const { isAdmin, isVIP } = useCurrentUser();
  const { markPortalVerified } = usePortalSession();
  const navigate = useNavigate();
  const verifyPassword = useVerifyPortalPassword();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login first');
      return;
    }

    if (!portalType) {
      toast.error('Please select a portal type');
      return;
    }

    if (!password) {
      toast.error('Please enter the portal password');
      return;
    }

    try {
      const isValid = await verifyPassword.mutateAsync({
        portalType: portalType as PortalType,
        password,
      });

      if (isValid) {
        markPortalVerified(portalType as 'admin' | 'user' | 'vip');
        toast.success('Portal access granted!');
        
        // Navigate to the appropriate portal
        if (portalType === 'admin') {
          navigate({ to: '/admin' });
        } else if (portalType === 'vip') {
          navigate({ to: '/portal/vip' });
        } else {
          navigate({ to: '/portal/user' });
        }
      } else {
        toast.error('Invalid password');
      }
    } catch (error: any) {
      console.error('Portal verification error:', error);
      toast.error(error.message || 'Access denied');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-12 flex items-center justify-center min-h-[600px]">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please login to access the portals</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-12 flex items-center justify-center min-h-[600px]">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-6 w-6 text-primary" />
            Portal Access
          </CardTitle>
          <CardDescription>
            Enter the portal password to continue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="portalType">Portal Type</Label>
              <Select value={portalType} onValueChange={(value) => setPortalType(value as PortalType)}>
                <SelectTrigger id="portalType">
                  <SelectValue placeholder="Select portal" />
                </SelectTrigger>
                <SelectContent>
                  {isAdmin && (
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Admin Portal
                      </div>
                    </SelectItem>
                  )}
                  {isVIP && (
                    <SelectItem value="vip">
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4" />
                        VIP Portal
                      </div>
                    </SelectItem>
                  )}
                  <SelectItem value="user">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      User Portal
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Portal Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter portal password"
                disabled={verifyPassword.isPending}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={verifyPassword.isPending || !portalType}
            >
              {verifyPassword.isPending ? 'Verifying...' : 'Access Portal'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
