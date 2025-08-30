import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { deactivateKeepAwake } from 'expo-keep-awake';
import { AppNavigator } from './src/navigation/AppNavigator';
import { theme } from './src/theme/theme';
import { UserProvider } from './src/context/UserContext';
import { initializeFirebaseForFunTogether } from './src/firebaseConfig';

// Suppress Firebase WebChannel warnings in development
if (__DEV__) {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    const message = args[0]?.toString?.() || '';
    if (message.includes('@firebase/firestore') && 
        (message.includes('WebChannelConnection') || 
         message.includes('RPC') || 
         message.includes('transport errored'))) {
      return; // Suppress noisy Firebase connection warnings
    }
    originalWarn.apply(console, args);
  };
}

export default function App() {
  // Initialize Firebase services
  useEffect(() => {
    initializeFirebaseForFunTogether();
  }, []);

  // Ensure the screen follows normal timeout behavior
  useEffect(() => {
    // Explicitly disable keep awake to ensure normal screen timeout
    deactivateKeepAwake();
  }, []);

  return (
    <PaperProvider theme={theme}>
      <UserProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <AppNavigator />
        </NavigationContainer>
      </UserProvider>
    </PaperProvider>
  );
}
