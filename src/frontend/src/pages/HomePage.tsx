import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Trophy, Zap, Users, Award } from 'lucide-react';
import ParticleBackground from '../components/visual/ParticleBackground';

export default function HomePage() {
  return (
    <div className="relative">
      <ParticleBackground />
      
      {/* Hero Section */}
      <section 
        className="relative min-h-[600px] flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage: 'url(/assets/generated/devbhumi-hero-bg.dim_1920x1080.png)',
          backgroundBlendMode: 'overlay',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        
        <div className="container relative z-10 text-center space-y-6 py-20">
          <h1 className="text-5xl md:text-7xl font-bold neon-text animate-fade-in">
            DevBhumi Esports
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Join the ultimate competitive gaming platform. Compete, win, and dominate.
          </p>
          <div className="flex flex-wrap gap-4 justify-center pt-4">
            <Button asChild size="lg" className="neon-glow">
              <Link to="/tournaments">
                <Trophy className="mr-2 h-5 w-5" />
                Browse Tournaments
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/portal">
                Enter Portal
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-20 bg-card/30">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 neon-text">
            Why Choose DevBhumi?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Zap className="h-10 w-10" />}
              title="Fast & Secure"
              description="Lightning-fast tournament registration with secure payment verification"
            />
            <FeatureCard
              icon={<Users className="h-10 w-10" />}
              title="Community Driven"
              description="Join a thriving community of competitive gamers and esports enthusiasts"
            />
            <FeatureCard
              icon={<Award className="h-10 w-10" />}
              title="Big Prizes"
              description="Compete for substantial prize pools and exclusive rewards"
            />
          </div>
        </div>
      </section>

      {/* Secret Portal Entry - Hidden in plain sight */}
      <div className="fixed bottom-4 right-4 opacity-0 hover:opacity-100 transition-opacity duration-300">
        <Link to="/portal">
          <div className="w-2 h-2 bg-primary rounded-full" />
        </Link>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 rounded-lg border border-border/50 bg-card/50 backdrop-blur hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10">
      <div className="text-primary mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
