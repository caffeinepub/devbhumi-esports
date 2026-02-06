import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreateTournament, useUpdateTournament } from '../../hooks/useQueries';
import { ExternalBlob, Status, type TournamentSafeView } from '../../backend';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface TournamentFormProps {
  tournament?: TournamentSafeView;
  onSuccess?: () => void;
}

interface TournamentFormData {
  name: string;
  game: string;
  description: string;
  entryFee: string;
  vipEntryFee: string;
  maxPlayers: string;
  prizePool: string;
  matchTime: string;
  roomID: string;
  roomPassword: string;
  status: Status;
}

export default function TournamentForm({ tournament, onSuccess }: TournamentFormProps) {
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const createTournament = useCreateTournament();
  const updateTournament = useUpdateTournament();

  const { register, handleSubmit, setValue, watch } = useForm<TournamentFormData>({
    defaultValues: {
      name: tournament?.name || '',
      game: tournament?.game || '',
      description: tournament?.description || '',
      entryFee: tournament?.entryFee.toString() || '',
      vipEntryFee: tournament?.vipEntryFee.toString() || '',
      maxPlayers: tournament?.maxPlayers.toString() || '',
      prizePool: tournament?.prizePool || '',
      matchTime: tournament?.matchTime || '',
      roomID: '',
      roomPassword: '',
      status: tournament?.status || Status.upcoming,
    },
  });

  const status = watch('status');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setThumbnailFile(e.target.files[0]);
    }
  };

  const onSubmit = async (data: TournamentFormData) => {
    try {
      setIsUploading(true);
      let thumbnailBlob: ExternalBlob | null = null;

      if (thumbnailFile) {
        const arrayBuffer = await thumbnailFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        thumbnailBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(percentage);
        });
      } else if (tournament?.thumbnail) {
        thumbnailBlob = tournament.thumbnail;
      }

      const tournamentData = {
        name: data.name,
        game: data.game,
        description: data.description,
        entryFee: BigInt(data.entryFee),
        vipEntryFee: BigInt(data.vipEntryFee),
        maxPlayers: BigInt(data.maxPlayers),
        prizePool: data.prizePool,
        matchTime: data.matchTime,
        roomID: data.roomID || null,
        roomPassword: data.roomPassword || null,
        status: data.status,
        thumbnail: thumbnailBlob,
      };

      if (tournament) {
        await updateTournament.mutateAsync({
          id: tournament.id,
          ...tournamentData,
        });
        toast.success('Tournament updated successfully!');
      } else {
        await createTournament.mutateAsync(tournamentData);
        toast.success('Tournament created successfully!');
      }

      onSuccess?.();
    } catch (error) {
      console.error('Failed to save tournament:', error);
      toast.error('Failed to save tournament');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const isPending = createTournament.isPending || updateTournament.isPending || isUploading;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Tournament Name *</Label>
            <Input id="name" {...register('name', { required: true })} disabled={isPending} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="game">Game *</Label>
            <Input id="game" {...register('game', { required: true })} disabled={isPending} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea id="description" {...register('description', { required: true })} disabled={isPending} rows={4} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="thumbnail">Thumbnail Image</Label>
            <Input 
              id="thumbnail" 
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              disabled={isPending}
            />
            {isUploading && uploadProgress > 0 && (
              <p className="text-sm text-muted-foreground">Upload progress: {uploadProgress}%</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tournament Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="entryFee">Entry Fee (₹) *</Label>
              <Input id="entryFee" type="number" {...register('entryFee', { required: true })} disabled={isPending} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vipEntryFee">VIP Entry Fee (₹) *</Label>
              <Input id="vipEntryFee" type="number" {...register('vipEntryFee', { required: true })} disabled={isPending} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxPlayers">Max Players *</Label>
              <Input id="maxPlayers" type="number" {...register('maxPlayers', { required: true })} disabled={isPending} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prizePool">Prize Pool *</Label>
              <Input id="prizePool" {...register('prizePool', { required: true })} disabled={isPending} placeholder="e.g., ₹10,000" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="matchTime">Match Time *</Label>
            <Input id="matchTime" {...register('matchTime', { required: true })} disabled={isPending} placeholder="e.g., 8:00 PM IST" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <Select value={status} onValueChange={(value) => setValue('status', value as Status)}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Status.upcoming}>Upcoming</SelectItem>
                <SelectItem value={Status.live}>Live</SelectItem>
                <SelectItem value={Status.completed}>Completed</SelectItem>
                <SelectItem value={Status.cancelled}>Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Room Credentials</CardTitle>
          <CardDescription>These will only be visible to verified participants and admins</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="roomID">Room ID</Label>
            <Input id="roomID" {...register('roomID')} disabled={isPending} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="roomPassword">Room Password</Label>
            <Input id="roomPassword" type="password" {...register('roomPassword')} disabled={isPending} />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {isUploading ? `Uploading... ${uploadProgress}%` : 'Saving...'}
          </>
        ) : (
          tournament ? 'Update Tournament' : 'Create Tournament'
        )}
      </Button>
    </form>
  );
}
