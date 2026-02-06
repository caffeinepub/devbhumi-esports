import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, DollarSign, Crown } from 'lucide-react';
import type { TournamentSafeView } from '../../backend';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { getStatusColor, getStatusLabel } from '../../lib/tournamentUtils';

interface TournamentCardProps {
  tournament: TournamentSafeView;
}

export default function TournamentCard({ tournament }: TournamentCardProps) {
  const { isVIP } = useCurrentUser();
  const navigate = useNavigate();
  const effectiveFee = isVIP ? tournament.vipEntryFee : tournament.entryFee;

  const handleClick = () => {
    navigate({ to: '/tournaments/$tournamentId', params: { tournamentId: tournament.id.toString() } });
  };

  return (
    <Card 
      className="h-full hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10 cursor-pointer"
      onClick={handleClick}
    >
      {tournament.thumbnail && (
        <img
          src={tournament.thumbnail.getDirectURL()}
          alt={tournament.name}
          className="w-full h-48 object-cover rounded-t-lg"
        />
      )}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-1">{tournament.name}</CardTitle>
          <Badge className={getStatusColor(tournament.status)}>
            {getStatusLabel(tournament.status)}
          </Badge>
        </div>
        <CardDescription>{tournament.game}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {tournament.description}
        </p>
        
        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{tournament.matchTime}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>Max {tournament.maxPlayers.toString()} players</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <div className="flex items-center gap-2">
              {isVIP && tournament.vipEntryFee < tournament.entryFee ? (
                <>
                  <span className="line-through text-muted-foreground">
                    ₹{tournament.entryFee.toString()}
                  </span>
                  <span className="font-semibold text-primary flex items-center gap-1">
                    <Crown className="h-3 w-3" />
                    ₹{effectiveFee.toString()}
                  </span>
                </>
              ) : (
                <span className="font-semibold">₹{effectiveFee.toString()}</span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
