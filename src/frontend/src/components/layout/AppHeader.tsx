import { Link } from '@tanstack/react-router';
import LoginButton from '../auth/LoginButton';
import { useAuth } from '../../hooks/useAuth';
import { Menu, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function AppHeader() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img 
            src="/assets/generated/devbhumi-esports-logo.dim_512x512.png" 
            alt="DevBhumi Esports" 
            className="h-10 w-10"
          />
          <span className="font-bold text-xl neon-text">DevBhumi Esports</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link 
            to="/" 
            className="text-sm font-medium transition-colors hover:text-primary"
          >
            Home
          </Link>
          <Link 
            to="/tournaments" 
            className="text-sm font-medium transition-colors hover:text-primary"
          >
            Tournaments
          </Link>
          {isAuthenticated && (
            <Link 
              to="/portal" 
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Portal
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-4">
          <LoginButton />
          
          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="flex flex-col gap-4 mt-8">
                <Link 
                  to="/" 
                  className="text-lg font-medium transition-colors hover:text-primary"
                >
                  Home
                </Link>
                <Link 
                  to="/tournaments" 
                  className="text-lg font-medium transition-colors hover:text-primary"
                >
                  Tournaments
                </Link>
                {isAuthenticated && (
                  <Link 
                    to="/portal" 
                    className="text-lg font-medium transition-colors hover:text-primary"
                  >
                    Portal
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
