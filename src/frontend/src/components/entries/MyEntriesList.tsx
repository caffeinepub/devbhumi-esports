import { useGetMyEntries, useListTournaments } from '../../hooks/useQueries';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link, useNavigate } from '@tanstack/react-router';
import { ExternalLink } from 'lucide-react';

export default function MyEntriesList() {
  const { data: entries, isLoading } = useGetMyEntries();
  const { data: tournaments } = useListTournaments();
  const navigate = useNavigate();

  if (isLoading) {
    return <p className="text-muted-foreground">Loading entries...</p>;
  }

  if (!entries || entries.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8">
        No tournament entries yet. Join a tournament to get started!
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tournament</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((entry) => {
          const tournament = tournaments?.find(t => t.id === entry.tournamentID);
          return (
            <TableRow key={entry.id.toString()}>
              <TableCell className="font-medium">
                {tournament?.name || `Tournament #${entry.tournamentID.toString()}`}
              </TableCell>
              <TableCell>₹{entry.expectedAmount.toString()}</TableCell>
              <TableCell>
                <Badge variant={
                  entry.paymentStatus === 'verified' ? 'default' :
                  entry.paymentStatus === 'rejected' ? 'destructive' : 'secondary'
                }>
                  {entry.paymentStatus}
                </Badge>
              </TableCell>
              <TableCell>
                {tournament && (
                  <button
                    onClick={() => navigate({ to: '/tournaments/$tournamentId', params: { tournamentId: tournament.id.toString() } })}
                    className="text-primary hover:underline flex items-center gap-1"
                  >
                    View <ExternalLink className="h-3 w-3" />
                  </button>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
