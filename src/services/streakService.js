// src/services/streakService.js

import AsyncStorage from '@react-native-async-storage/async-storage';

const STREAK_KEY = '@streak';

/**
 * Lê o objeto de streak do AsyncStorage.
 * Se não existir, retorna o estado inicial.
 */
export async function loadStreak() {
  const json = await AsyncStorage.getItem(STREAK_KEY);
  return json
    ? JSON.parse(json)
    : { streakCount: 0, blocksUsed: 0, history: [] };
}

/**
 * Salva o objeto streak no AsyncStorage.
 */
export async function saveStreak(obj) {
  await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(obj));
}

/**
 * Registra o dia atual no history se ainda não estiver lá,
 * recalcula streakCount (dias consecutivos) e blocksUsed (dias não praticados).
 */
export async function recordTodayIfNeeded() {
  const { streakCount, blocksUsed, history } = await loadStreak();
  const today = new Date();
  const todayStr = today.toISOString().slice(0,10); // "YYYY-MM-DD"

  // Se já registrou hoje, não faz nada
  if (history.includes(todayStr)) {
    return { streakCount, blocksUsed, history };
  }

  // Adiciona hoje ao histórico
  const newHistory = [...history, todayStr].sort(); 

  // Recalcula streakCount: conta quantos dias seguidos terminam em hoje
  let count = 0;
  for (let i = newHistory.length - 1; i >= 0; i--) {
    const d = new Date(newHistory[i]);
    const expected = new Date();
    expected.setDate(today.getDate() - count);
    const expStr = expected.toISOString().slice(0,10);
    if (newHistory[i] === expStr) {
      count++;
    } else {
      break;
    }
  }

  // blocksUsed: quantos dias faltaram entre o primeiro registro e hoje?
  // Simplificação: dias totais desde o primeiro registro menos history.length
  let blocks = 0;
  if (newHistory.length > 0) {
    const first = new Date(newHistory[0]);
    const diffDays = Math.floor((today - first)/(1000*3600*24)) + 1;
    blocks = diffDays - newHistory.length;
  }

  const updated = {
    streakCount: count,
    blocksUsed: blocks,
    history: newHistory,
  };
  await saveStreak(updated);
  return updated;
}
