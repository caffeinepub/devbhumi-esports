import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { UserProfile, ExtendedRole } from '../backend';

export function useCurrentUser() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  const isVIP = query.data?.extendedRole === 'vip' && query.data?.isActive;
  const isAdmin = 
    (query.data?.extendedRole === 'mainAdmin' || query.data?.extendedRole === 'coAdmin') && 
    query.data?.isActive;
  const isMainAdmin = query.data?.extendedRole === 'mainAdmin' && query.data?.isActive;

  return {
    userProfile: query.data,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
    isVIP,
    isAdmin,
    isMainAdmin,
    refetch: query.refetch,
  };
}

export function useEffectiveFee(entryFee: bigint, vipEntryFee: bigint): bigint {
  const { isVIP } = useCurrentUser();
  return isVIP ? vipEntryFee : entryFee;
}
