// src/context/PostsContext.js
import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const PostsContext = createContext();

export function PostsProvider({ children }) {
  const [posts, setPosts] = useState([]);

  // Ao montar, carrega do AsyncStorage
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('@posts');
      setPosts(raw ? JSON.parse(raw) : []);
    })();
  }, []);

  // Persiste no estado e no AsyncStorage
  const persist = async (newPosts) => {
    setPosts(newPosts);
    try {
      await AsyncStorage.setItem('@posts', JSON.stringify(newPosts));
    } catch (e) {
      console.error('Erro salvando posts:', e);
    }
  };

  // Adiciona um novo post
  const addPost = (post) => {
    const withDefaults = {
      ...post,
      likes: post.likes ?? [],       // inicia array de curtidas
      comments: post.comments ?? [], // inicia array de comentários
    };
    persist([withDefaults, ...posts]);
  };

  // Alterna like/unlike para um dado usuário
  const toggleLike = (postId, userId) => {
    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      const hasLiked = Array.isArray(p.likes) && p.likes.includes(userId);
      return {
        ...p,
        likes: hasLiked
          ? p.likes.filter(id => id !== userId)
          : [...(p.likes || []), userId],
      };
    });
    persist(updated);
  };

  // Adiciona um comentário (objeto { id, user, text, date })
  const addComment = (postId, comment) => {
    const updated = posts.map(p =>
      p.id === postId
        ? { ...p, comments: [...(p.comments || []), comment] }
        : p
    );
    persist(updated);
  };

  return (
    <PostsContext.Provider
      value={{
        posts,
        addPost,
        toggleLike,
        addComment,
      }}
    >
      {children}
    </PostsContext.Provider>
  );
}
