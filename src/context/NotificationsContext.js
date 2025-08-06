// src/context/NotificationsContext.js
import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const NotificationsContext = createContext();

export function NotificationsProvider({ children }) {
  const [feedCount, setFeedCount] = useState(0);

  // Carrega contagem salva ao iniciar
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('@feedCount');
      if (raw) setFeedCount(parseInt(raw, 10));
    })();
  }, []);

  // Persiste no AsyncStorage sempre que mudar
  useEffect(() => {
    AsyncStorage.setItem('@feedCount', String(feedCount));
  }, [feedCount]);

  const incrementFeed = () => setFeedCount(c => c + 1);
  const clearFeed     = () => setFeedCount(0);

  return (
    <NotificationsContext.Provider value={{ feedCount, incrementFeed, clearFeed }}>
      {children}
    </NotificationsContext.Provider>
  );
}
