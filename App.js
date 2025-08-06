// App.js

import 'react-native-svg'; // registra componentes SVG usados por Victory
import React, { useEffect } from 'react';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { PostsProvider } from './src/context/PostsContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  // Verifica e aplica atualizações OTA via expo-updates,
  // mas somente em builds que não sejam o Expo Go
  useEffect(() => {
    let isMounted = true;

    async function checkForUpdates() {
      // Se for o Expo Go, pula a checagem
      if (Constants.appOwnership === 'expo') {
        console.log('Expo Go detectado — pulando checkForUpdateAsync()');
        return;
      }

      try {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          if (isMounted) {
            await Updates.reloadAsync();
          }
        }
      } catch (e) {
        console.warn('Erro ao verificar atualizações:', e);
      }
    }

    checkForUpdates();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <PostsProvider>
      <AppNavigator />
    </PostsProvider>
  );
}
