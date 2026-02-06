import { useCurrentUser } from '../hooks/useCurrentUser';
import { useGetMyEntries, useListTournaments } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import { User, Trophy, TrendingUp, ExternalLink } from 'lucide-react';
import MyEntriesList from '../components/entries/MyEntriesList';

export default function UserPortalPage() {
  const { userProfile } = useCurrentUser();
  const { data: entries } = useGetMyEntries();
  const { data: tournaments } = useListTournaments();

  const verifiedCount = entries?.filter(e => e.paymentStatus === 'verified').length || 0;
  const pendingCount = entries?.filter(e => e.paymentStatus === 'pending').length || 0;
  const totalTournaments = tournaments?.length || 0;

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 neon-text">User Portal</h1>
        <p className="text-muted-foreground">Manage your tournament entries and profile</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Display Name</p>
              <p className="text-lg font-semibold">{userProfile?.name || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Role</p>
              <Badge variant="secondary">
                {userProfile?.extendedRole === 'vip' ? 'VIP Member' : 'User'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Verified Entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-primary">{verifiedCount}</p>
            <p className="text-sm text-muted-foreground mt-1">Active tournaments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-yellow-500">{pendingCount}</p>
            <p className="text-sm text-muted-foreground mt-1">Awaiting verification</p>
          </CardContent>
        </Card>
      </div>

      {/* Entries List */}
      <div className="mt-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>My Tournament Entries</CardTitle>
                <CardDescription>View and manage your tournament registrations</CardDescription>
              </div>
              <Button asChild>
                <Link to="/tournaments">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Browse Tournaments
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <MyEntriesList />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
