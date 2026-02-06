import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { 
  TournamentSafeView, 
  TournamentWithCredentials, 
  TournamentEntry,
  AppSettings,
  AuditLogEntry,
  UserProfile,
  ExtendedRole,
  Status,
  PortalType,
  PaymentStatus
} from '../backend';
import { ExternalBlob } from '../backend';
import type { Principal } from '@dfinity/principal';

// Tournament Queries
export function useListTournaments() {
  const { actor, isFetching } = useActor();

  return useQuery<TournamentSafeView[]>({
    queryKey: ['tournaments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTournaments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTournamentDetails(id: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<TournamentSafeView | null>({
    queryKey: ['tournament', id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      return actor.getTournamentDetails(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetTournamentWithCredentials(id: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<TournamentWithCredentials | null>({
    queryKey: ['tournament-credentials', id?.toString()],
    queryFn: async () => {
      if (!actor || !id) return null;
      try {
        return await actor.getTournamentWithCredentials(id);
      } catch (error) {
        console.error('Failed to fetch credentials:', error);
        return null;
      }
    },
    enabled: !!actor && !isFetching && id !== null,
    retry: false,
  });
}

export function useCreateTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      game: string;
      description: string;
      entryFee: bigint;
      vipEntryFee: bigint;
      maxPlayers: bigint;
      prizePool: string;
      matchTime: string;
      roomID: string | null;
      roomPassword: string | null;
      status: Status;
      thumbnail: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createTournament(
        data.name,
        data.game,
        data.description,
        data.entryFee,
        data.vipEntryFee,
        data.maxPlayers,
        data.prizePool,
        data.matchTime,
        data.roomID,
        data.roomPassword,
        data.status,
        data.thumbnail
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });
}

export function useUpdateTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name: string;
      game: string;
      description: string;
      entryFee: bigint;
      vipEntryFee: bigint;
      maxPlayers: bigint;
      prizePool: string;
      matchTime: string;
      roomID: string | null;
      roomPassword: string | null;
      status: Status;
      thumbnail: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTournament(
        data.id,
        data.name,
        data.game,
        data.description,
        data.entryFee,
        data.vipEntryFee,
        data.maxPlayers,
        data.prizePool,
        data.matchTime,
        data.roomID,
        data.roomPassword,
        data.status,
        data.thumbnail
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      queryClient.invalidateQueries({ queryKey: ['tournament', variables.id.toString()] });
    },
  });
}

export function useDeleteTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteTournament(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });
}

// Entry Queries
export function useJoinTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tournamentID: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.joinTournament(tournamentID);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-entries'] });
    },
  });
}

export function useSubmitPaymentProof() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { entryID: bigint; paymentProof: ExternalBlob }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitPaymentProof(data.entryID, data.paymentProof);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-entries'] });
      queryClient.invalidateQueries({ queryKey: ['pending-entries'] });
    },
  });
}

export function useGetMyEntries() {
  const { actor, isFetching } = useActor();

  return useQuery<TournamentEntry[]>({
    queryKey: ['my-entries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPendingEntries() {
  const { actor, isFetching } = useActor();

  return useQuery<TournamentEntry[]>({
    queryKey: ['pending-entries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApprovePayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entryID: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approvePayment(entryID);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-entries'] });
      queryClient.invalidateQueries({ queryKey: ['my-entries'] });
    },
  });
}

export function useRejectPayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entryID: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectPayment(entryID);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-entries'] });
      queryClient.invalidateQueries({ queryKey: ['my-entries'] });
    },
  });
}

// Settings Queries
export function useGetPublicSettings() {
  const { actor, isFetching } = useActor();

  return useQuery<{ announcementBanner: string; socialLinks: [string, string][] }>({
    queryKey: ['public-settings'],
    queryFn: async () => {
      if (!actor) return { announcementBanner: '', socialLinks: [] };
      return actor.getPublicSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSettings() {
  const { actor, isFetching } = useActor();

  return useQuery<AppSettings>({
    queryKey: ['settings'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: AppSettings) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSettings(settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['public-settings'] });
    },
  });
}

export function useSetPortalPassword() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (data: { portalType: PortalType; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setPortalPassword(data.portalType, data.password);
    },
  });
}

// User Management
export function useListAllUsers() {
  const { actor, isFetching } = useActor();

  return useQuery<[Principal, UserProfile][]>({
    queryKey: ['all-users'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { user: Principal; role: ExtendedRole }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.assignUserRole(data.user, data.role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-users'] });
    },
  });
}

export function useToggleUserActiveStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.toggleUserActiveStatus(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-users'] });
    },
  });
}

// Audit Log
export function useGetAuditLog(limit: bigint = BigInt(50)) {
  const { actor, isFetching } = useActor();

  return useQuery<AuditLogEntry[]>({
    queryKey: ['audit-log', limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAuditLog(limit);
    },
    enabled: !!actor && !isFetching,
  });
}

// Portal Verification
export function useVerifyPortalPassword() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (data: { portalType: PortalType; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.verifyPortalPassword(data.portalType, data.password);
    },
  });
}
