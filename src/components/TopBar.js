// src/components/TopBar.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function TopBar({ level, streak, xp, energy }) {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* Conquistas (abre seleção de conquistas) */}
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('AchievementsSelect')}
      >
        <FontAwesome5 name="medal" size={20} color="#fff" />
        <Text style={styles.text}>{level}</Text>
      </TouchableOpacity>

      {/* Streak (abre detalhe de streak) */}
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('StreakDetail')}
      >
        <Ionicons name="flame" size={20} color="#fff" />
        <Text style={styles.text}>{streak}</Text>
      </TouchableOpacity>

      {/* Loja Premium T2W MAX (abre PremiumStore) */}
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('PremiumStore')}
      >
        <MaterialCommunityIcons name="hexagon-multiple" size={20} color="#0af" />
        <Text style={styles.text}>{xp}</Text>
      </TouchableOpacity>

      {/* Feed Social Interno (abre SocialFeed) */}
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate('SocialFeed')}
      >
        <MaterialCommunityIcons name="heart" size={20} color="#f55" />
        <Text style={styles.text}>{energy}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#000',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    color: '#fff',
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '600',
  },
});