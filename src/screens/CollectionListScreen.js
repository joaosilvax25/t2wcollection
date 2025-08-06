// src/screens/CollectionListScreen.js
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SwipeListView } from 'react-native-swipe-list-view';
import FlipCard from '../components/FlipCard';
import { AntDesign } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import { listMinis, deleteMini } from '../services/miniService';

export default function CollectionListScreen({ route, navigation }) {
  const { galleryId, title } = route.params;
  const { user } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const isFocused = useIsFocused();

  // Função para carregar as minis do Firestore
  const loadData = async () => {
    if (!user) return;
    try {
      const list = await listMinis(user.uid, galleryId);
      setData(list);
    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  };

  // Define título do header
  useEffect(() => {
    navigation.setOptions({ headerShown: true, title });
  }, [title]);

  // Recarrega sempre que a tela ficar em foco
  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused, user]);

  // Exclui uma mini e recarrega a lista
  const handleDelete = (id) => {
    Alert.alert(
      'Confirmar exclusão',
      'Deseja apagar esta miniatura?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Deletar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMini(id);
              loadData();
            } catch (e) {
              Alert.alert('Erro', e.message);
            }
          },
        },
      ]
    );
  };

  // Navega para a tela de edição, passando a mini selecionada
  const handleEdit = (item) => {
    navigation.navigate('AddMiniature', {
      editItem: item,
      defaultGallery: galleryId,
    });
  };

  // Botões ocultos (editar / deletar)
  const renderHiddenItem = ({ item }) => (
    <View style={styles.rowBack}>
      <TouchableOpacity
        style={[styles.backButton, styles.editBtn]}
        onPress={() => handleEdit(item)}
      >
        <Text style={styles.backText}>Editar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.backButton, styles.deleteBtn]}
        onPress={() => handleDelete(item.id)}
      >
        <Text style={styles.backText}>Deletar</Text>
      </TouchableOpacity>
    </View>
  );

  // Cartão flip (frente: imagem, nome, preço | verso: detalhes)
  const renderItem = ({ item }) => {
    const front = (
      <View style={styles.card}>
        {item.imageUrl && (
          <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
        )}
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>
            R$ {Number(item.price).toFixed(2)}
          </Text>
        </View>
      </View>
    );
    const back = (
      <View style={[styles.card, styles.cardBack]}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.descFull}>
          {item.description || 'Sem descrição'}
        </Text>
        <Text style={styles.subtitle}>
          Preço pago: R$ {Number(item.price).toFixed(2)}
        </Text>
      </View>
    );
    return (
      <View style={styles.rowFront}>
        <FlipCard front={front} back={back} style={{ borderRadius: 8 }} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <SwipeListView
        data={data}
        keyExtractor={i => i.id}
        renderItem={renderItem}
        renderHiddenItem={renderHiddenItem}
        leftOpenValue={75}
        rightOpenValue={-75}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Nenhuma miniatura nesta galeria.
          </Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          navigation.navigate('AddMiniature', { defaultGallery: galleryId })
        }
      >
        <AntDesign name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  rowFront: {
    marginHorizontal: 16,
    marginBottom: 12,
  },

  rowBack: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 8,
  },
  backButton: {
    width: 85,
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBtn: {
    backgroundColor: '#0af',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  deleteBtn: {
    backgroundColor: '#e60000',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  backText: { color: '#fff', fontWeight: 'bold' },

  card: {
    flexDirection: 'row',
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 28,
    alignItems: 'center',
    width: '100%',
  },
  cardBack: {
    flexDirection: 'column',
    justifyContent: 'center',
  },

  thumb: {
    width: 60,
    height: 60,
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
  descFull: {
    color: '#ccc',
    fontSize: 14,
    marginVertical: 8,
  },
  subtitle: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 4,
  },
  price: {
    color: '#0af',
    fontSize: 14,
    fontWeight: 'bold',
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
