// src/screens/GamificationScreen.js
import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Achievements from '../components/Achievements';
import MiniOfTheDay from '../components/MiniOfTheDay';
import StreakBadge from '../components/StreakBadge';

const screenWidth = Dimensions.get('window').width;

const LEVELS = [
  { count: 1, title: 'Rookie' },
  { count: 5, title: 'Collector' },
  { count: 10, title: 'Expert' },
  { count: 20, title: 'Master' },
  { count: 50, title: 'Legend' },
];

export default function GamificationScreen() {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem('@minis');
      const list = stored ? JSON.parse(stored) : [];
      setTotal(list.length);
    })();
  }, []);

  // Determina nível atual e próximo
  let currentLevel = LEVELS[0];
  for (let lvl of LEVELS) {
    if (total >= lvl.count) currentLevel = lvl;
    else break;
  }
  const nextLevel = LEVELS.find(l => l.count > total);

  // Progresso para próximo nível
  const progressFraction = nextLevel
    ? total / nextLevel.count
    : 1;
  const progressPercent = Math.floor(progressFraction * 100);

  // Desafios de exemplo
  const challenges = [
    { title: 'Cadastre 3 minis esta semana', progress: Math.min(total, 3), target: 3 },
    { title: 'Atualize 5 descrições até 30/08', progress: 0, target: 5 },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Conquistas & Desafios</Text>

      {/* Barra de XP */}
      <View style={styles.xpContainer}>
        <Text style={styles.xpLabel}>
          XP: {total} / {nextLevel ? nextLevel.count : total}
        </Text>
        <View style={styles.xpBarBackground}>
          <View
            style={[
              styles.xpBarFill,
              { width: (screenWidth - 32) * progressFraction },
            ]}
          />
        </View>
        {nextLevel ? (
          <Text style={styles.xpNext}>
            {progressPercent}% para {nextLevel.title}
          </Text>
        ) : (
          <Text style={styles.xpNext}>Você é uma Lenda! 🏆</Text>
        )}
      </View>

      {/* Miniatura do Dia */}
      <MiniOfTheDay />

      {/* Streak Diário */}
      <StreakBadge />

      {/* Badges */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏅 Badges</Text>
        {LEVELS.map(lvl => {
          const unlocked = total >= lvl.count;
          return (
            <Text
              key={lvl.count}
              style={[
                styles.badgeText,
                unlocked ? styles.badgeUnlocked : styles.badgeLocked,
              ]}
            >
              {unlocked ? '✓' : '✗'} {lvl.title}{' '}
              {unlocked
                ? `(${lvl.count} mini${lvl.count > 1 ? 's' : ''})`
                : `(faltam ${lvl.count - total})`}
            </Text>
          );
        })}
      </View>

      {/* Desafios Atuais */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎯 Desafios Atuais</Text>
        {challenges.map((ch, i) => (
          <Text key={i} style={styles.challengeText}>
            {i + 1}. {ch.title} ({ch.progress}/{ch.target})
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  content: { padding: 16, paddingBottom: 40 },

  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },

  xpContainer: { marginBottom: 16 },
  xpLabel: { color: '#fff', fontSize: 14, marginBottom: 4 },
  xpBarBackground: {
    width: '100%',
    height: 10,
    backgroundColor: '#222',
    borderRadius: 5,
  },
  xpBarFill: {
    height: 10,
    backgroundColor: '#0af',
    borderRadius: 5,
  },
  xpNext: { color: '#ccc', fontSize: 12, marginTop: 4 },

  section: { marginTop: 16 },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  badgeText: { fontSize: 14, marginBottom: 6 },
  badgeUnlocked: { color: '#0af' },
  badgeLocked: { color: '#888' },

  challengeText: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 6,
  },
});
