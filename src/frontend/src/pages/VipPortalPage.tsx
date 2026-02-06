import { useCurrentUser } from '../hooks/useCurrentUser';
import { useGetMyEntries, useListTournaments } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import { Crown, Trophy, Sparkles, DollarSign, ExternalLink } from 'lucide-react';
import MyEntriesList from '../components/entries/MyEntriesList';

export default function VipPortalPage() {
  const { userProfile } = useCurrentUser();
  const { data: entries } = useGetMyEntries();
  const { data: tournaments } = useListTournaments();

  const verifiedCount = entries?.filter(e => e.paymentStatus === 'verified').length || 0;

  return (
    <div className="container py-12 vip-theme">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 vip-text flex items-center gap-3">
          <Crown className="h-10 w-10" />
          VIP Portal
        </h1>
        <p className="text-muted-foreground">Exclusive access for VIP members</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* VIP Profile Card */}
        <Card className="border-vip bg-vip-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 vip-text">
              <Crown className="h-5 w-5" />
              VIP Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Display Name</p>
              <p className="text-lg font-semibold">{userProfile?.name || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Membership</p>
              <Badge className="bg-vip text-vip-foreground">
                <Crown className="h-3 w-3 mr-1" />
                VIP Member
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* VIP Benefits */}
        <Card className="border-vip bg-vip-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 vip-text">
              <Sparkles className="h-5 w-5" />
              VIP Benefits
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <BenefitItem icon={<DollarSign className="h-4 w-4" />} text="Discounted entry fees" />
            <BenefitItem icon={<Trophy className="h-4 w-4" />} text="Priority tournament access" />
            <BenefitItem icon={<Crown className="h-4 w-4" />} text="Exclusive tournaments" />
          </CardContent>
        </Card>

        {/* Stats */}
        <Card className="border-vip bg-vip-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 vip-text">
              <Trophy className="h-5 w-5" />
              Active Tournaments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold vip-text">{verifiedCount}</p>
            <p className="text-sm text-muted-foreground mt-1">Verified entries</p>
          </CardContent>
        </Card>
      </div>

      {/* VIP Pricing Info */}
      <Card className="mt-8 border-vip bg-vip-card">
        <CardHeader>
          <CardTitle className="vip-text">VIP Pricing</CardTitle>
          <CardDescription>Enjoy discounted entry fees on all tournaments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {tournaments?.slice(0, 6).map((tournament) => (
              <div key={tournament.id.toString()} className="p-4 rounded-lg border border-vip/30 bg-background/50">
                <p className="font-semibold mb-2">{tournament.name}</p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground line-through">
                    ₹{tournament.entryFee.toString()}
                  </span>
                  <span className="text-lg font-bold vip-text">
                    ₹{tournament.vipEntryFee.toString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Entries List */}
      <div className="mt-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>My Tournament Entries</CardTitle>
                <CardDescription>View and manage your tournament registrations</CardDescription>
              </div>
              <Button asChild className="bg-vip hover:bg-vip/90">
                <Link to="/tournaments">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Browse Tournaments
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <MyEntriesList />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BenefitItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className="text-vip">{icon}</div>
      <span>{text}</span>
    </div>
  );
}
