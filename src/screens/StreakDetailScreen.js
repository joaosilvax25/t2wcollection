// src/screens/StreakDetailScreen.js

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AntDesign, MaterialIcons } from '@expo/vector-icons';

import { recordTodayIfNeeded, loadStreak } from '../services/streakService';

export default function StreakDetailScreen({ navigation }) {
  const isFocused = useIsFocused();

  const [streakCount, setStreakCount] = useState(0);
  const [blocksUsed, setBlocksUsed]   = useState(0);
  const [history, setHistory]         = useState([]); // ["2025-07-28", ...]

  useEffect(() => {
    if (!isFocused) return;

    (async () => {
      // Se o usuário acabou de subir uma mini hoje, registre no streak
      const just = await AsyncStorage.getItem('@justUploadedToday');
      if (just === 'true') {
        await recordTodayIfNeeded();
        await AsyncStorage.removeItem('@justUploadedToday');
      }
      // Então carregue o estado atualizado do streak
      const s = await loadStreak();
      setStreakCount(s.streakCount);
      setBlocksUsed(s.blocksUsed);
      setHistory(s.history);
    })();
  }, [isFocused]);

  const today = new Date();
  const monthTitle = today.toLocaleString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();
  const dayCells = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ofensiva</Text>
        <TouchableOpacity>
          <MaterialIcons name="share" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <Text style={[styles.tab, styles.activeTab]}>PESSOAL</Text>
        <Text style={styles.tab}>AMIGOS</Text>
      </View>

      {/* Streak */}
      <View style={styles.streakContainer}>
        <Text style={styles.streakCount}>{streakCount}</Text>
        <Text style={styles.streakLabel}>dias de ofensiva!</Text>
      </View>

      {/* KPIs */}
      <View style={styles.kpis}>
        <View style={styles.kpiBox}>
          <AntDesign name="checkcircleo" size={24} color="#0af" />
          <Text style={styles.kpiValue}>{history.length}</Text>
          <Text style={styles.kpiLabel}>Dias de prática</Text>
        </View>
        <View style={styles.kpiBox}>
          <MaterialIcons name="block" size={24} color="#f00" />
          <Text style={styles.kpiValue}>{blocksUsed}</Text>
          <Text style={styles.kpiLabel}>Bloqueios usados</Text>
        </View>
      </View>

      {/* Calendário */}
      <Text style={styles.monthTitle}>{monthTitle}</Text>
      <View style={styles.calendar}>
        {dayCells.map(day => {
          const dd = String(day).padStart(2, '0');
          const mm = String(today.getMonth() + 1).padStart(2, '0');
          const dateKey = `${today.getFullYear()}-${mm}-${dd}`;
          const active = history.includes(dateKey);
          return (
            <View key={day} style={styles.dayCell}>
              <Text style={[styles.dayText, active && styles.dayActive]}>
                {day}
              </Text>
            </View>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginBottom: 16,
  },
  tab: { color: '#888', fontSize: 14, paddingVertical: 8 },
  activeTab: {
    color: '#0af',
    borderBottomWidth: 2,
    borderBottomColor: '#0af',
  },

  streakContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  streakCount: { color: '#fff', fontSize: 64, fontWeight: 'bold' },
  streakLabel: { color: '#888', fontSize: 16 },

  kpis: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  kpiBox: { alignItems: 'center' },
  kpiValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  kpiLabel: { color: '#888', fontSize: 12 },

  monthTitle: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 16,
    marginBottom: 8,
  },
  calendar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 16,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  dayText: { color: '#444' },
  dayActive: {
    backgroundColor: '#0af',
    color: '#000',
    borderRadius: 16,
    padding: 4,
  },
});
