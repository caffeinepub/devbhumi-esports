import { useParams, Link } from '@tanstack/react-router';
import { useGetTournamentDetails, useGetTournamentWithCredentials, useGetMyEntries } from '../hooks/useQueries';
import { useAuth } from '../hooks/useAuth';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Calendar, Users, Trophy, DollarSign, Lock, Unlock } from 'lucide-react';
import JoinTournamentCard from '../components/entries/JoinTournamentCard';
import { getStatusColor, getStatusLabel } from '../lib/tournamentUtils';

export default function TournamentDetailsPage() {
  const { tournamentId } = useParams({ from: '/tournaments/$tournamentId' });
  const tournamentIdBigInt = BigInt(tournamentId);
  
  const { isAuthenticated } = useAuth();
  const { isAdmin } = useCurrentUser();
  const { data: tournament, isLoading } = useGetTournamentDetails(tournamentIdBigInt);
  const { data: credentialsData } = useGetTournamentWithCredentials(isAuthenticated ? tournamentIdBigInt : null);
  const { data: myEntries } = useGetMyEntries();

  const myEntry = myEntries?.find(e => e.tournamentID === tournamentIdBigInt);
  const hasCredentials = !!credentialsData?.roomID;

  if (isLoading) {
    return (
      <div className="container py-12">
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="container py-12 text-center">
        <p className="text-xl text-muted-foreground">Tournament not found</p>
        <Button asChild className="mt-4">
          <Link to="/tournaments">Back to Tournaments</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <Button asChild variant="ghost" className="mb-6">
        <Link to="/tournaments">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Tournaments
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              {tournament.thumbnail && (
                <img
                  src={tournament.thumbnail.getDirectURL()}
                  alt={tournament.name}
                  className="w-full h-64 object-cover rounded-lg mb-4"
                />
              )}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-3xl neon-text">{tournament.name}</CardTitle>
                  <CardDescription className="text-lg mt-2">{tournament.game}</CardDescription>
                </div>
                <Badge className={getStatusColor(tournament.status)}>
                  {getStatusLabel(tournament.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">{tournament.description}</p>

              <div className="grid sm:grid-cols-2 gap-4 pt-4">
                <InfoItem icon={<Trophy />} label="Prize Pool" value={tournament.prizePool} />
                <InfoItem icon={<Users />} label="Max Players" value={tournament.maxPlayers.toString()} />
                <InfoItem icon={<Calendar />} label="Match Time" value={tournament.matchTime} />
                <InfoItem 
                  icon={<DollarSign />} 
                  label="Entry Fee" 
                  value={`₹${tournament.entryFee.toString()}`}
                />
              </div>
            </CardContent>
          </Card>

          {hasCredentials && (
            <Card className="border-primary/50 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Unlock className="h-5 w-5 text-primary" />
                  Room Credentials
                </CardTitle>
                <CardDescription>
                  {isAdmin ? 'Admin access' : 'Your payment has been verified'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Room ID</p>
                  <p className="text-lg font-mono bg-background/50 p-2 rounded border">
                    {credentialsData.roomID || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Password</p>
                  <p className="text-lg font-mono bg-background/50 p-2 rounded border">
                    {credentialsData.roomPassword || 'Not set'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {!hasCredentials && isAuthenticated && myEntry && (
            <Card className="border-muted">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                  Room Credentials Locked
                </CardTitle>
                <CardDescription>
                  Credentials will be revealed once your payment is verified by an admin
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
          {isAuthenticated && !myEntry && tournament.status === 'upcoming' && (
            <JoinTournamentCard tournament={tournament} />
          )}

          {myEntry && (
            <Card>
              <CardHeader>
                <CardTitle>Your Entry</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge variant={
                      myEntry.paymentStatus === 'verified' ? 'default' :
                      myEntry.paymentStatus === 'rejected' ? 'destructive' : 'secondary'
                    }>
                      {myEntry.paymentStatus}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-medium">₹{myEntry.expectedAmount.toString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
      <div className="text-primary">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}
