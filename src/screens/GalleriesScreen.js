// src/screens/GalleriesScreen.js

import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { SwipeRow } from 'react-native-swipe-list-view';
import { AntDesign } from '@expo/vector-icons';
import TopBar from '../components/TopBar';

import { AuthContext } from '../context/AuthContext';
import {
  listGalleries,
  deleteGallery,
} from '../services/galleryService';

export default function GalleriesScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [galleries, setGalleries] = useState([]);

  // Carrega galerias do Firestore sempre que a tela ganha foco
  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const list = await listGalleries(user.uid);
        setGalleries(list);
      } catch (e) {
        Alert.alert('Erro', e.message);
      }
    };
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation, user]);

  // Exclui galeria e recarrega lista
  const handleDelete = (id) => {
    Alert.alert(
      'Confirmar exclusão',
      'Deseja realmente apagar esta galeria?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Deletar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteGallery(id);
              const list = await listGalleries(user.uid);
              setGalleries(list);
            } catch (e) {
              Alert.alert('Erro', e.message);
            }
          },
        },
      ]
    );
  };

  // Navega para edição, passando o objeto completo
  const handleEdit = (gallery) => {
    navigation.navigate('CreateGallery', { editGallery: gallery });
  };

  const renderItem = ({ item }) => (
    <View style={styles.cell}>
      <SwipeRow leftOpenValue={75} rightOpenValue={-75}>
        {/* Hidden row */}
        <View style={styles.rowBack}>
          <TouchableOpacity
            style={[styles.backButton, styles.editBtn]}
            onPress={() => handleEdit(item)}
          >
            <AntDesign name="edit" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.backButton, styles.deleteBtn]}
            onPress={() => handleDelete(item.id)}
          >
            <AntDesign name="delete" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Visible row */}
        <TouchableOpacity
          style={styles.card}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('CollectionList', {
              galleryId: item.id,
              title: item.name,
            })
          }
        >
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <AntDesign name="picture" size={48} color="#888" />
            </View>
          )}
          <Text style={styles.name}>{item.name}</Text>
        </TouchableOpacity>
      </SwipeRow>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <TopBar level={galleries.length} streak={0} xp={0} energy={0} />

      <FlatList
        data={galleries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhuma galeria criada.</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateGallery')}
      >
        <AntDesign name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  list: { padding: 16 },

  // Cada célula do grid
  cell: {
    flex: 1,
    margin: 8,
  },

  // Botões escondidos atrás do card
  rowBack: {
    alignItems: 'center',
    backgroundColor: '#000',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 8,
    overflow: 'hidden',
  },
  backButton: {
    width: 75,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBtn: { backgroundColor: '#0af' },
  deleteBtn: { backgroundColor: '#e60000' },

  // Card visível
  card: {
    backgroundColor: '#111',
    borderRadius: 8,
    overflow: 'hidden',
    alignItems: 'center',
    padding: 12,
  },
  image: {
    width: '100%',
    height: 100,
    borderRadius: 4,
    marginBottom: 8,
  },
  placeholder: {
    width: '100%',
    height: 100,
    borderRadius: 4,
    backgroundColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },

  empty: {
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
  },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#0af',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
