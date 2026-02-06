import { useListAllUsers, useAssignUserRole, useToggleUserActiveStatus } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ExtendedRole } from '../../backend';
import type { Principal } from '@dfinity/principal';

export default function UserManagementTab() {
  const { data: users, isLoading } = useListAllUsers();
  const assignRole = useAssignUserRole();
  const toggleStatus = useToggleUserActiveStatus();

  const handleRoleChange = async (user: Principal, role: ExtendedRole) => {
    try {
      await assignRole.mutateAsync({ user, role });
      toast.success('Role updated successfully!');
    } catch (error) {
      console.error('Failed to update role:', error);
      toast.error('Failed to update role');
    }
  };

  const handleToggleStatus = async (user: Principal) => {
    try {
      await toggleStatus.mutateAsync(user);
      toast.success('User status updated!');
    } catch (error) {
      console.error('Failed to toggle status:', error);
      toast.error('Failed to update status');
    }
  };

  if (isLoading) {
    return <p className="text-muted-foreground">Loading users...</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
        <CardDescription>Manage user roles and access</CardDescription>
      </CardHeader>
      <CardContent>
        {!users || users.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No users found</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Principal</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map(([principal, profile]) => (
                <TableRow key={principal.toString()}>
                  <TableCell className="font-medium">{profile.name || 'Unknown'}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {principal.toString().slice(0, 12)}...
                  </TableCell>
                  <TableCell>
                    <Select
                      value={profile.extendedRole || 'user'}
                      onValueChange={(value) => handleRoleChange(principal, value as ExtendedRole)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mainAdmin">Main Admin</SelectItem>
                        <SelectItem value="coAdmin">Co-Admin</SelectItem>
                        <SelectItem value="vip">VIP</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Badge variant={profile.isActive ? 'default' : 'secondary'}>
                      {profile.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleStatus(principal)}
                      disabled={toggleStatus.isPending}
                    >
                      {profile.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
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
