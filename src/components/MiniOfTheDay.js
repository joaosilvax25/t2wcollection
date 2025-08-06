// src/components/MiniOfTheDay.js
import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MiniOfTheDay({ isFocused }) {
  const [todayMini, setTodayMini] = useState(null);

  useEffect(() => {
    if (!isFocused) return;
    (async () => {
      const stored = await AsyncStorage.getItem('@minis');
      const list = stored ? JSON.parse(stored) : [];
      if (list.length === 0) return;

      const todayKey = new Date().toISOString().slice(0,10);
      const lastDate = await AsyncStorage.getItem('@motdDate');
      let chosen;

      if (lastDate === todayKey) {
        const id = await AsyncStorage.getItem('@motdId');
        chosen = list.find(m => m.id === id);
      } else {
        chosen = list[Math.floor(Math.random() * list.length)];
        await AsyncStorage.setItem('@motdDate', todayKey);
        await AsyncStorage.setItem('@motdId', chosen.id);
      }
      setTodayMini(chosen);
    })();
  }, [isFocused]);

  if (!todayMini) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎲 Miniatura do Dia</Text>
      {todayMini.imageUri && (
        <Image source={{ uri: todayMini.imageUri }} style={styles.thumb} />
      )}
      <Text style={styles.name}>{todayMini.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#111',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    color: '#0af',
    fontSize: 14,
    marginBottom: 6,
    fontWeight: 'bold',
  },
  thumb: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#222',
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
