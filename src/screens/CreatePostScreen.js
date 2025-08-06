// src/screens/CreatePostScreen.js
import React, { useState, useContext } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image
} from 'react-native';
import { AntDesign, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { PostsContext } from '../context/PostsContext';

export default function CreatePostScreen({ navigation }) {
  const { addPost } = useContext(PostsContext);
  const [text, setText] = useState('');
  const [imageUri, setImageUri] = useState(null);

  // Seleciona imagem da galeria
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permissão negada para acessar a galeria!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets.length) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Publica o post
  const handlePost = () => {
    const id = Date.now().toString();
    // Extrai hashtags e menções via regex
    const tags = Array.from(text.matchAll(/#(\w+)/g), m => m[1]);
    const mentions = Array.from(text.matchAll(/@(\w+)/g), m => m[1]);

    const newPost = {
      id,
      user: 'Você',
      description: text.trim(),
      imageUri,
      tags,
      mentions,
      likes: [],      // agora é um array para podermos usar .includes()
      comments: [],   // array de { id, user, text, date }
      createdAt: Date.now(),
    };

    addPost(newPost);
    navigation.goBack();
  };

  // só habilita se houver texto ou imagem
  const canPost = Boolean(text.trim() || imageUri);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancelar</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          onPress={handlePost}
          disabled={!canPost}
          style={[
            styles.postBtn,
            !canPost && { opacity: 0.5 }
          ]}
        >
          <Text style={styles.postText}>Postar</Text>
        </TouchableOpacity>
      </View>

      {/* Campo de texto e preview de imagem */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.row}>
            <Ionicons name="person-circle-outline" size={40} color="#888" />
            <TextInput
              style={styles.input}
              placeholder="O que está acontecendo?"
              placeholderTextColor="#888"
              multiline
              value={text}
              onChangeText={setText}
            />
          </View>

          {imageUri && (
            <Image
              source={{ uri: imageUri }}
              style={styles.imagePreview}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Toolbar de recursos */}
      <View style={styles.toolbar}>
        <TouchableOpacity onPress={pickImage}>
          <MaterialCommunityIcons
            name="image-outline"
            size={24}
            color="#0af"
          />
        </TouchableOpacity>
        <TouchableOpacity>
          <MaterialCommunityIcons
            name="eye-off-outline"
            size={24}
            color="#0af"
          />
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={styles.live}>LIVE</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <MaterialCommunityIcons name="gif" size={24} color="#0af" />
        </TouchableOpacity>
        <TouchableOpacity>
          <MaterialCommunityIcons
            name="format-list-bulleted"
            size={24}
            color="#0af"
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    // desloca o header mais abaixo em iOS
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
    paddingBottom: 8,
  },
  cancel: {
    color: '#fff',
    fontSize: 16,
  },
  postBtn: {
    backgroundColor: '#0af',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  postText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    marginLeft: 12,
    maxHeight: 200,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginTop: 12,
    backgroundColor: '#222',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  live: {
    color: '#0af',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
