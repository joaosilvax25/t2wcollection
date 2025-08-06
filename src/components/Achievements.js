// src/components/Achievements.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

// Definição de níveis e ícones
const LEVELS = [
  { count: 1,   title: 'Rookie',     icon: 'user-astronaut' },
  { count: 5,   title: 'Collector',  icon: 'box-open'      },
  { count: 10,  title: 'Expert',     icon: 'star'          },
  { count: 20,  title: 'Master',     icon: 'crown'         },
  { count: 50,  title: 'Legend',     icon: 'medal'         },
];

export default function Achievements({ total }) {
  // Encontra o nível atual
  let current = LEVELS[0];
  for (let lvl of LEVELS) {
    if (total >= lvl.count) current = lvl;
    else break;
  }
  // Quantas faltam para o próximo nível
  const next = LEVELS.find(l => l.count > total);
  const toNext = next ? next.count - total : 0;

  return (
    <View style={styles.container}>
      <FontAwesome5 name={current.icon} size={32} color="#0af" />
      <View style={styles.texts}>
        <Text style={styles.title}>Nível: {current.title}</Text>
        {next ? (
          <Text style={styles.subtitle}>
            {toNext} mini{toNext>1?'s':''} para {next.title}
          </Text>
        ) : (
          <Text style={styles.subtitle}>Você é uma Lenda! 🏆</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#111',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  texts: {
    marginLeft: 12,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#ccc',
    fontSize: 12,
    marginTop: 4,
  },
});
