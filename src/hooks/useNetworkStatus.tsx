import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

import { updateNetworkStatus } from '../services/gps.service';

export interface NetworkStatus {
  isOnline: boolean;
  type: string | null;
  isInternetReachable: boolean | null;
}

const NetworkContext = createContext<NetworkStatus | null>(null);

function useNetworkStatusValue(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: true,
    type: null,
    isInternetReachable: null,
  });

  const handleChange = useCallback((state: NetInfoState) => {
    const online = !!(state.isConnected && state.isInternetReachable !== false);
    setStatus({
      isOnline: online,
      type: state.type,
      isInternetReachable: state.isInternetReachable,
    });
    updateNetworkStatus(online);
  }, []);

  useEffect(() => {
    void NetInfo.fetch().then(handleChange);
    const unsub = NetInfo.addEventListener(handleChange);
    return () => {
      unsub();
    };
  }, [handleChange]);

  return status;
}

export function NetworkStatusProvider({ children }: { children: React.ReactNode }) {
  const value = useNetworkStatusValue();
  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}

export function useNetworkStatus(): NetworkStatus {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    throw new Error('useNetworkStatus must be used within NetworkStatusProvider');
  }
  return ctx;
}
