import { useInternetIdentity } from './useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { clearSessionParameter } from '../utils/urlParams';

export function useAuth() {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const principalString = identity?.getPrincipal().toString();

  const logout = useCallback(async () => {
    await clear();
    queryClient.clear();
    // Clear portal session
    clearSessionParameter('portal-admin');
    clearSessionParameter('portal-user');
    clearSessionParameter('portal-vip');
  }, [clear, queryClient]);

  return {
    isAuthenticated,
    principalString,
    login,
    logout,
    loginStatus,
    identity,
  };
}
