import { SiInstagram, SiYoutube, SiDiscord } from 'react-icons/si';
import { Heart } from 'lucide-react';
import { useGetPublicSettings } from '../../hooks/useQueries';

export default function AppFooter() {
  const { data: settings } = useGetPublicSettings();

  const socialLinks = settings?.socialLinks || [];

  return (
    <footer className="border-t border-border/40 bg-card/50 backdrop-blur">
      <div className="container py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>© 2026. Built with</span>
            <Heart className="h-4 w-4 text-primary fill-primary" />
            <span>using</span>
            <a 
              href="https://caffeine.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </div>

          {socialLinks.length > 0 && (
            <div className="flex items-center gap-4">
              {socialLinks.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label={platform}
                >
                  {platform.toLowerCase() === 'instagram' && <SiInstagram className="h-5 w-5" />}
                  {platform.toLowerCase() === 'youtube' && <SiYoutube className="h-5 w-5" />}
                  {platform.toLowerCase() === 'discord' && <SiDiscord className="h-5 w-5" />}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
