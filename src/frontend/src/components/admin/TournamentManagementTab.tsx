import { useState } from 'react';
import { useListTournaments, useDeleteTournament } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2 } from 'lucide-react';
import TournamentForm from '../tournaments/TournamentForm';
import { toast } from 'sonner';
import { getStatusColor, getStatusLabel } from '../../lib/tournamentUtils';
import type { TournamentSafeView } from '../../backend';

export default function TournamentManagementTab() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<TournamentSafeView | null>(null);
  const { data: tournaments, isLoading } = useListTournaments();
  const deleteTournament = useDeleteTournament();

  const handleDelete = async (id: bigint) => {
    if (!confirm('Are you sure you want to delete this tournament?')) return;

    try {
      await deleteTournament.mutateAsync(id);
      toast.success('Tournament deleted successfully!');
    } catch (error) {
      console.error('Failed to delete tournament:', error);
      toast.error('Failed to delete tournament');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Tournament Management</CardTitle>
            <CardDescription>Create, edit, and manage tournaments</CardDescription>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Tournament
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Tournament</DialogTitle>
              </DialogHeader>
              <TournamentForm onSuccess={() => setIsCreateOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground">Loading tournaments...</p>
        ) : !tournaments || tournaments.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No tournaments yet. Create your first tournament!
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Game</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Entry Fee</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tournaments.map((tournament) => (
                <TableRow key={tournament.id.toString()}>
                  <TableCell className="font-medium">{tournament.name}</TableCell>
                  <TableCell>{tournament.game}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(tournament.status)}>
                      {getStatusLabel(tournament.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>₹{tournament.entryFee.toString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog open={editingTournament?.id === tournament.id} onOpenChange={(open) => !open && setEditingTournament(null)}>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setEditingTournament(tournament)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Edit Tournament</DialogTitle>
                          </DialogHeader>
                          <TournamentForm 
                            tournament={tournament} 
                            onSuccess={() => setEditingTournament(null)} 
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(tournament.id)}
                        disabled={deleteTournament.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
