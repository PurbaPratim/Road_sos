import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useColorScheme } from 'react-native';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useNetworkStore } from '@/stores/networkStore';
import { startQueueProcessor } from '@/services/offlineService';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
    },
  },
});

export default function RootLayout() {
  const initialize = useAuthStore((s) => s.initialize);
  const loadSettings = useSettingsStore((s) => s.load);
  const initNetwork = useNetworkStore((s) => s.initialize);
  const colorScheme = useColorScheme();

  useEffect(() => {
    const unsubAuth = initialize();
    loadSettings();
    const unsubNetwork = initNetwork();
    startQueueProcessor();

    return () => {
      unsubAuth();
      unsubNetwork();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="sos" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="first-aid" options={{ headerShown: true, title: 'First Aid Assistant' }} />
          <Stack.Screen name="service-detail" options={{ headerShown: true, title: 'Service Details' }} />
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
