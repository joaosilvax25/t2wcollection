// src/screens/AchievementsSelectScreen.js
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  Alert,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { AntDesign } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { getAchievementsStatus } from '../services/achievementService';

export default function AchievementsSelectScreen({ navigation }) {
  const { user, signOut } = useContext(AuthContext);
  const isFocused = useIsFocused();
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    if (!user || !isFocused) return;
    (async () => {
      try {
        const stats = await getAchievementsStatus(user.uid);
        setAchievements(stats);
      } catch (e) {
        Alert.alert('Erro ao carregar conquistas', e.message);
      }
    })();
  }, [user, isFocused]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <AntDesign
        name={item.unlocked ? 'checkcircle' : 'closecircle'}
        size={36}
        color={item.unlocked ? '#0af' : '#888'}
      />
      <View style={styles.texts}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
      {item.unlocked && <Text style={styles.ok}>✓</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Header */}
      <View style={styles.header}>
        <AntDesign
          name="close"
          size={28}
          color="#fff"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Conquistas</Text>
        <AntDesign
          name="logout"
          size={24}
          color="#fff"
          onPress={() =>
            Alert.alert(
              'Sair',
              'Deseja realmente sair?',
              [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Sair',
                  style: 'destructive',
                  onPress: signOut,
                },
              ]
            )
          }
        />
      </View>

      {/* Lista de Conquistas */}
      <FlatList
        data={achievements}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Carregando conquistas...</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    // empurra tudo pra baixo evitando ficar colado na StatusBar
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  texts: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  description: {
    color: '#ccc',
    fontSize: 12,
    marginTop: 2,
  },
  ok: {
    color: '#0af',
    fontSize: 18,
    fontWeight: 'bold',
  },
  empty: {
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
  },
});
