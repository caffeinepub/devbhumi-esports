import { useGetPendingEntries, useApprovePayment, useRejectPayment, useListTournaments } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function VerificationPanelTab() {
  const { data: pendingEntries, isLoading } = useGetPendingEntries();
  const { data: tournaments } = useListTournaments();
  const approvePayment = useApprovePayment();
  const rejectPayment = useRejectPayment();

  const handleApprove = async (entryId: bigint) => {
    try {
      await approvePayment.mutateAsync(entryId);
      toast.success('Payment approved successfully!');
    } catch (error) {
      console.error('Failed to approve payment:', error);
      toast.error('Failed to approve payment');
    }
  };

  const handleReject = async (entryId: bigint) => {
    try {
      await rejectPayment.mutateAsync(entryId);
      toast.success('Payment rejected');
    } catch (error) {
      console.error('Failed to reject payment:', error);
      toast.error('Failed to reject payment');
    }
  };

  if (isLoading) {
    return <p className="text-muted-foreground">Loading pending entries...</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Verification</CardTitle>
        <CardDescription>
          Review and approve/reject tournament entry payments
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!pendingEntries || pendingEntries.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No pending payments to review
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tournament</TableHead>
                <TableHead>Participant</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Proof</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingEntries.map((entry) => {
                const tournament = tournaments?.find(t => t.id === entry.tournamentID);
                return (
                  <TableRow key={entry.id.toString()}>
                    <TableCell className="font-medium">
                      {tournament?.name || `Tournament #${entry.tournamentID.toString()}`}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {entry.participant.toString().slice(0, 12)}...
                    </TableCell>
                    <TableCell>₹{entry.expectedAmount.toString()}</TableCell>
                    <TableCell>
                      {entry.paymentProof ? (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Payment Proof</DialogTitle>
                            </DialogHeader>
                            <img
                              src={entry.paymentProof.getDirectURL()}
                              alt="Payment proof"
                              className="w-full rounded-lg"
                            />
                          </DialogContent>
                        </Dialog>
                      ) : (
                        <Badge variant="secondary">No proof</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(entry.id)}
                          disabled={approvePayment.isPending || !entry.paymentProof}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(entry.id)}
                          disabled={rejectPayment.isPending}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
