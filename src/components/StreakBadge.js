// src/components/StreakBadge.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function StreakBadge({ isFocused }) {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!isFocused) return;
    (async () => {
      const json = await AsyncStorage.getItem('@streak');
      const s = json ? JSON.parse(json) : {};
      setStreak(s.streakCount || 0);
    })();
  }, [isFocused]);

  if (streak < 1) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        🔥 Streak: {streak} dia{streak>1?'s':''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#333',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  text: {
    color: '#0af',
    fontWeight: 'bold',
  },
});
