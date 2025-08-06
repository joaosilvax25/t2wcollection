// src/screens/PostDetailScreen.js
import React, { useContext, useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { PostsContext } from '../context/PostsContext';

export default function PostDetailScreen({ navigation, route }) {
  const { postId } = route.params;
  const { posts, addComment } = useContext(PostsContext);
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState('');

  useEffect(() => {
    // buscar o post atualizado sempre que 'posts' mudar
    const p = posts.find(p => p.id === postId);
    setPost(p || null);
  }, [posts, postId]);

  const handleAddComment = () => {
    if (!comment.trim() || !post) return;
    addComment(postId, {
      id: Date.now().toString(),
      user: 'Você',
      text: comment.trim(),
      date: Date.now(),
    });
    setComment('');
  };

  if (!post) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.empty}>Post não encontrado.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="arrowleft" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Comentários</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Conteúdo do post */}
      <View style={styles.postContainer}>
        <Text style={styles.postUser}>{post.user}</Text>
        <Text style={styles.postDesc}>{post.description}</Text>
      </View>

      {/* Lista de comentários */}
      <FlatList
        data={post.comments}
        keyExtractor={c => c.id}
        renderItem={({ item }) => (
          <View style={styles.comment}>
            <Text style={styles.commentUser}>{item.user}</Text>
            <Text style={styles.commentText}>{item.text}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Seja o primeiro a comentar!</Text>
        }
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16 }}
      />

      {/* Campo para novo comentário */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Escreva um comentário..."
            placeholderTextColor="#888"
            value={comment}
            onChangeText={setComment}
          />
          <TouchableOpacity onPress={handleAddComment} style={styles.sendBtn}>
            <AntDesign name="arrowup" size={24} color="#0af" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 48 : 16,
    paddingBottom: 12,
    backgroundColor: '#000',
  },
  headerTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '600',
  },
  postContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  postUser: {
    color: '#0af',
    fontWeight: '700',
    marginBottom: 4,
  },
  postDesc: {
    color: '#fff',
    fontSize: 16,
  },
  comment: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 12,
    marginVertical: 4,
  },
  commentUser: {
    color: '#0af',
    fontWeight: '600',
    marginBottom: 2,
  },
  commentText: {
    color: '#fff',
    fontSize: 14,
  },
  empty: {
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#222',
    backgroundColor: '#000',
  },
  input: {
    flex: 1,
    color: '#fff',
    backgroundColor: '#222',
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 40,
  },
  sendBtn: {
    marginLeft: 12,
  },
});
