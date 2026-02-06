import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useJoinTournament } from '../../hooks/useQueries';
import { useEffectiveFee } from '../../hooks/useCurrentUser';
import type { TournamentSafeView } from '../../backend';
import { toast } from 'sonner';
import { Trophy, Crown } from 'lucide-react';
import PaymentProofUploader from './PaymentProofUploader';

interface JoinTournamentCardProps {
  tournament: TournamentSafeView;
}

export default function JoinTournamentCard({ tournament }: JoinTournamentCardProps) {
  const [entryId, setEntryId] = useState<bigint | null>(null);
  const joinTournament = useJoinTournament();
  const effectiveFee = useEffectiveFee(tournament.entryFee, tournament.vipEntryFee);
  const isVIP = effectiveFee === tournament.vipEntryFee && tournament.vipEntryFee < tournament.entryFee;

  const handleJoin = async () => {
    try {
      const id = await joinTournament.mutateAsync(tournament.id);
      setEntryId(id);
      toast.success('Successfully joined tournament!');
    } catch (error: any) {
      console.error('Failed to join tournament:', error);
      toast.error(error.message || 'Failed to join tournament');
    }
  };

  if (entryId) {
    return <PaymentProofUploader entryId={entryId} expectedAmount={effectiveFee} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Join Tournament
        </CardTitle>
        <CardDescription>Register and submit payment proof</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 rounded-lg bg-muted/50 space-y-2">
          <p className="text-sm text-muted-foreground">Entry Fee</p>
          <div className="flex items-center gap-2">
            {isVIP ? (
              <>
                <span className="text-sm line-through text-muted-foreground">
                  ₹{tournament.entryFee.toString()}
                </span>
                <span className="text-2xl font-bold text-primary flex items-center gap-1">
                  <Crown className="h-5 w-5" />
                  ₹{effectiveFee.toString()}
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold">₹{effectiveFee.toString()}</span>
            )}
          </div>
          {isVIP && (
            <p className="text-xs text-primary">VIP discount applied!</p>
          )}
        </div>

        <Button 
          onClick={handleJoin} 
          disabled={joinTournament.isPending}
          className="w-full"
        >
          {joinTournament.isPending ? 'Joining...' : 'Join Tournament'}
        </Button>
      </CardContent>
    </Card>
  );
}
