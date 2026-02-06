import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield } from 'lucide-react';
import VerificationPanelTab from '../components/admin/VerificationPanelTab';
import TournamentManagementTab from '../components/admin/TournamentManagementTab';
import UserManagementTab from '../components/admin/UserManagementTab';
import SettingsTab from '../components/admin/SettingsTab';
import AuditLogTab from '../components/admin/AuditLogTab';

export default function AdminPanelPage() {
  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 neon-text flex items-center gap-3">
          <Shield className="h-10 w-10" />
          Mountain Palace
        </h1>
        <p className="text-muted-foreground">Admin control panel</p>
      </div>

      <Tabs defaultValue="verification" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="tournaments">Tournaments</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="verification">
          <VerificationPanelTab />
        </TabsContent>

        <TabsContent value="tournaments">
          <TournamentManagementTab />
        </TabsContent>

        <TabsContent value="users">
          <UserManagementTab />
        </TabsContent>

        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>

        <TabsContent value="audit">
          <AuditLogTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
