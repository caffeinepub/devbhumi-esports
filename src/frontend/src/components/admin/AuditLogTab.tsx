import { useGetAuditLog } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export default function AuditLogTab() {
  const { data: auditLog, isLoading } = useGetAuditLog(BigInt(100));

  if (isLoading) {
    return <p className="text-muted-foreground">Loading audit log...</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Log</CardTitle>
        <CardDescription>Recent admin actions and sensitive operations</CardDescription>
      </CardHeader>
      <CardContent>
        {!auditLog || auditLog.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No audit entries yet</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Principal</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLog.map((entry) => (
                <TableRow key={entry.id.toString()}>
                  <TableCell className="text-xs">
                    {new Date(Number(entry.timestamp) / 1000000).toLocaleString()}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {entry.principal.toString().slice(0, 12)}...
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{entry.action}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {entry.details}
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
