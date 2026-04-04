import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NetworkStatusProvider } from './src/hooks/useNetworkStatus';
import { initGpsDb } from './src/local-db/gpsDb';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useNotifications } from './src/hooks/useNotifications';
import { usePlansSocket } from './src/hooks/usePlansSocket';

function AppContent() {
  useNotifications();
  usePlansSocket();
  return <RootNavigator />;
}

export default function App() {
  useEffect(() => {
    initGpsDb();
  }, []);

  return (
    <SafeAreaProvider>
      <NetworkStatusProvider>
        <StatusBar style="dark" />
        <AppContent />
      </NetworkStatusProvider>
    </SafeAreaProvider>
  );
}
