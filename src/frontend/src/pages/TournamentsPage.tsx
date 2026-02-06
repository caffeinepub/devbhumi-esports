import { useListTournaments } from '../hooks/useQueries';
import TournamentCard from '../components/tournaments/TournamentCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy } from 'lucide-react';

export default function TournamentsPage() {
  const { data: tournaments, isLoading } = useListTournaments();

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 neon-text flex items-center gap-3">
          <Trophy className="h-8 w-8" />
          Tournaments
        </h1>
        <p className="text-muted-foreground">
          Browse and join upcoming esports tournaments
        </p>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-lg" />
          ))}
        </div>
      ) : tournaments && tournaments.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <TournamentCard key={tournament.id.toString()} tournament={tournament} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Trophy className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <p className="text-xl text-muted-foreground">No tournaments available yet</p>
        </div>
      )}
    </div>
  );
}
