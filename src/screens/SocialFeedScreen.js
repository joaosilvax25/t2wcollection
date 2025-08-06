// src/screens/SocialFeedScreen.js
import React, { useContext, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  AntDesign,
  FontAwesome5,
  MaterialCommunityIcons,
  Ionicons,
} from '@expo/vector-icons';
import { PostsContext } from '../context/PostsContext';

export default function SocialFeedScreen({ navigation }) {
  const { posts, toggleLike } = useContext(PostsContext);
  const currentUser = 'Você'; // ou obter do contexto/set de auth

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // só para forçar re-render se precisar
    });
    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item }) => {
    const liked = Array.isArray(item.likes) && item.likes.includes(currentUser);

    return (
      <View style={styles.card}>
        {/* Header do post */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {/* navegar ao perfil */}}>
            <FontAwesome5 name="user-circle" size={32} color="#888" />
          </TouchableOpacity>
          <Text style={styles.username}>{item.user}</Text>
        </View>

        {/* Imagem do post ou placeholder */}
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.postImage} />
        ) : (
          <View style={styles.postImagePlaceholder}>
            <MaterialCommunityIcons name="cube-outline" size={80} color="#333" />
          </View>
        )}

        {/* Descrição */}
        <Text style={styles.description}>{item.description}</Text>

        {/* Tags */}
        <View style={styles.tagContainer}>
          {item.tags.map(t => (
            <Text key={t} style={styles.tag}>#{t}</Text>
          ))}
        </View>

        {/* Ações: curtir e comentar */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.action}
            onPress={() => toggleLike(item.id, currentUser)}
          >
            <AntDesign
              name={liked ? 'heart' : 'hearto'}
              size={20}
              color={liked ? '#f55' : '#fff'}
            />
            <Text style={styles.actionText}>{Array.isArray(item.likes) ? item.likes.length : 0}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.action}
            onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
          >
            <AntDesign name="message1" size={20} color="#fff" />
            <Text style={styles.actionText}>{Array.isArray(item.comments) ? item.comments.length : 0}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Barra superior */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Feed Social</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Lista de posts */}
      <FlatList
        data={posts}
        keyExtractor={i => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />

      {/* Botão flutuante para criar novo post */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePost')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  list: { padding: 16 },
  card: {
    backgroundColor: '#111',
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  username: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
  },
  postImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#222',
  },
  postImagePlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#222',
  },
  description: {
    color: '#fff',
    padding: 12,
    fontSize: 14,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  tag: {
    color: '#0af',
    marginRight: 8,
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  actionText: {
    color: '#fff',
    marginLeft: 4,
    fontSize: 14,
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
