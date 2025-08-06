// src/screens/RankingScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';

export default function RankingScreen() {
  const [top10, setTop10] = useState([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) return;
    (async () => {
      // Carrega todas as minis
      const raw = await AsyncStorage.getItem('@minis');
      const list = raw ? JSON.parse(raw) : [];

      // Ordena por preço atual (maior para menor) e pega top 10
      const sorted = list
        .slice() // evita mutação
        .sort((a, b) => Number(b.price) - Number(a.price));
      setTop10(sorted.slice(0, 10));
    })();
  }, [isFocused]);

  const renderItem = ({ item, index }) => (
    <View style={styles.row}>
      <Text style={styles.rank}>{index + 1}.</Text>
      {item.imageUri && (
        <Image source={{ uri: item.imageUri }} style={styles.thumb} />
      )}
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>
          R$ {Number(item.price).toFixed(2)}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <Text style={styles.title}>🏆 Top 10 Mais Valorizadas</Text>

      <FlatList
        data={top10}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Nenhuma miniatura cadastrada.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 12,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  rank: {
    color: '#0af',
    fontSize: 18,
    width: 28,
    textAlign: 'center',
  },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#222',
  },
  info: { flex: 1 },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  price: {
    color: '#0af',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  empty: {
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
  },
});
