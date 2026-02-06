import { useGetPublicSettings } from '../../hooks/useQueries';
import { Megaphone } from 'lucide-react';

export default function AnnouncementBanner() {
  const { data: settings } = useGetPublicSettings();

  if (!settings?.announcementBanner) return null;

  return (
    <div className="bg-primary text-primary-foreground py-2 px-4">
      <div className="container flex items-center justify-center gap-2 text-sm">
        <Megaphone className="h-4 w-4 flex-shrink-0" />
        <p className="text-center">{settings.announcementBanner}</p>
      </div>
    </div>
  );
}
