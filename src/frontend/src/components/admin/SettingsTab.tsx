import { useState, useEffect } from 'react';
import { useGetSettings, useUpdateSettings, useSetPortalPassword } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { PortalType } from '../../backend';

export default function SettingsTab() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const setPortalPassword = useSetPortalPassword();

  const [announcementBanner, setAnnouncementBanner] = useState('');
  const [upiID, setUpiID] = useState('');
  const [socialLinks, setSocialLinks] = useState<[string, string][]>([]);
  
  const [adminPassword, setAdminPassword] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [vipPassword, setVipPassword] = useState('');

  useEffect(() => {
    if (settings) {
      setAnnouncementBanner(settings.announcementBanner);
      setUpiID(settings.upiID);
      setSocialLinks(settings.socialLinks);
    }
  }, [settings]);

  const handleSaveSettings = async () => {
    if (!settings) return;

    try {
      await updateSettings.mutateAsync({
        announcementBanner,
        upiID,
        socialLinks,
        adminPortalPasswordHash: settings.adminPortalPasswordHash,
        userPortalPasswordHash: settings.userPortalPasswordHash,
        vipPortalPasswordHash: settings.vipPortalPasswordHash,
      });
      toast.success('Settings updated successfully!');
    } catch (error) {
      console.error('Failed to update settings:', error);
      toast.error('Failed to update settings');
    }
  };

  const handleSetPassword = async (portalType: PortalType, password: string) => {
    if (!password) {
      toast.error('Please enter a password');
      return;
    }

    try {
      await setPortalPassword.mutateAsync({ portalType, password });
      toast.success(`${portalType} portal password updated!`);
      
      // Clear the password field
      if (portalType === PortalType.admin) setAdminPassword('');
      if (portalType === PortalType.user) setUserPassword('');
      if (portalType === PortalType.vip) setVipPassword('');
    } catch (error) {
      console.error('Failed to set portal password:', error);
      toast.error('Failed to set portal password');
    }
  };

  if (isLoading) {
    return <p className="text-muted-foreground">Loading settings...</p>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Configure site-wide settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="announcement">Announcement Banner</Label>
            <Textarea
              id="announcement"
              value={announcementBanner}
              onChange={(e) => setAnnouncementBanner(e.target.value)}
              placeholder="Enter announcement text"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="upi">UPI ID</Label>
            <Input
              id="upi"
              value={upiID}
              onChange={(e) => setUpiID(e.target.value)}
              placeholder="your-upi@bank"
            />
          </div>

          <Button onClick={handleSaveSettings} disabled={updateSettings.isPending}>
            <Save className="h-4 w-4 mr-2" />
            {updateSettings.isPending ? 'Saving...' : 'Save Settings'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Portal Passwords</CardTitle>
          <CardDescription>Set passwords for portal access</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="admin-password">Admin Portal Password</Label>
            <div className="flex gap-2">
              <Input
                id="admin-password"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <Button onClick={() => handleSetPassword(PortalType.admin, adminPassword)}>
                Set
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-password">User Portal Password</Label>
            <div className="flex gap-2">
              <Input
                id="user-password"
                type="password"
                value={userPassword}
                onChange={(e) => setUserPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <Button onClick={() => handleSetPassword(PortalType.user, userPassword)}>
                Set
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vip-password">VIP Portal Password</Label>
            <div className="flex gap-2">
              <Input
                id="vip-password"
                type="password"
                value={vipPassword}
                onChange={(e) => setVipPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <Button onClick={() => handleSetPassword(PortalType.vip, vipPassword)}>
                Set
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
