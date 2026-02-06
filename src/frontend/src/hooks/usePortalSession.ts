import { useState, useEffect } from 'react';
import { storeSessionParameter, getSessionParameter, clearSessionParameter } from '../utils/urlParams';

type PortalType = 'admin' | 'user' | 'vip';

export function usePortalSession() {
  const [verifiedPortals, setVerifiedPortals] = useState<Set<PortalType>>(new Set());

  useEffect(() => {
    // Load verified portals from session storage
    const portals = new Set<PortalType>();
    if (getSessionParameter('portal-admin') === 'true') portals.add('admin');
    if (getSessionParameter('portal-user') === 'true') portals.add('user');
    if (getSessionParameter('portal-vip') === 'true') portals.add('vip');
    setVerifiedPortals(portals);
  }, []);

  const markPortalVerified = (portalType: PortalType) => {
    storeSessionParameter(`portal-${portalType}`, 'true');
    setVerifiedPortals((prev) => new Set(prev).add(portalType));
  };

  const isPortalVerified = (portalType: PortalType) => {
    return verifiedPortals.has(portalType);
  };

  const clearPortalSessions = () => {
    clearSessionParameter('portal-admin');
    clearSessionParameter('portal-user');
    clearSessionParameter('portal-vip');
    setVerifiedPortals(new Set());
  };

  return {
    markPortalVerified,
    isPortalVerified,
    clearPortalSessions,
  };
}
