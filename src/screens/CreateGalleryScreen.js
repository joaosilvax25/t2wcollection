// src/screens/CreateGalleryScreen.js

import React, { useState, useContext, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  Image,
  StyleSheet,
  StatusBar,
  Alert,
  Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../context/AuthContext';
import { createGallery, updateGallery } from '../services/galleryService';

export default function CreateGalleryScreen({ route, navigation }) {
  const { user } = useContext(AuthContext);

  // Se veio editGallery nos params, estamos em modo edição
  const editGallery = route.params?.editGallery;
  const editing = Boolean(editGallery);

  const [name, setName] = useState(editGallery?.name || '');
  const [imageUri, setImageUri] = useState(editGallery?.imageUrl || null);

  // Ajusta título da tela conforme o modo
  useEffect(() => {
    navigation.setOptions({
      title: editing ? 'Editar Galeria' : 'Nova Galeria',
      headerShown: true,
    });
  }, [editing]);

  // Pede permissões de câmera e biblioteca
  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        await ImagePicker.requestMediaLibraryPermissionsAsync();
        await ImagePicker.requestCameraPermissionsAsync();
      }
    })();
  }, []);

  // Abre galeria para escolher imagem
  const pickImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4,3],
        quality: 0.7,
      });
      if (!res.canceled && res.assets.length) {
        setImageUri(res.assets[0].uri);
      }
    } catch (e) {
      Alert.alert('Erro ao acessar galeria', e.message);
    }
  };

  // Abre câmera para tirar foto
  const takePhoto = async () => {
    try {
      const res = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4,3],
        quality: 0.7,
      });
      if (!res.canceled && res.assets.length) {
        setImageUri(res.assets[0].uri);
      }
    } catch (e) {
      Alert.alert('Erro ao abrir câmera', e.message);
    }
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Atenção', 'Defina um nome para a galeria.');
      return;
    }
    try {
      if (editing) {
        // Atualiza no Firestore, incluindo nova capa se houver
        await updateGallery(editGallery.id, trimmed, imageUri);
      } else {
        // Cria nova no Firestore com capa opcional
        await createGallery(user.uid, trimmed, imageUri);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <View style={styles.form}>
        {/* Preview da capa */}
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.preview} />
          ) : (
            <Text style={styles.imagePlaceholderText}>Toque para escolher capa</Text>
          )}
        </TouchableOpacity>

        {/* Botões de seleção */}
        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.btn} onPress={pickImage}>
            <Text style={styles.btnText}>Galeria</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={takePhoto}>
            <Text style={styles.btnText}>Câmera</Text>
          </TouchableOpacity>
        </View>

        {/* Nome da galeria */}
        <TextInput
          placeholder="Nome da galeria"
          placeholderTextColor="#888"
          style={styles.input}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        {/* Salvar */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>
            {editing ? 'Salvar Alterações' : 'Criar Galeria'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 16 },
  form: { flex: 1, justifyContent: 'center' },
  imagePicker: {
    height: 200,
    backgroundColor: '#222',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  preview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  imagePlaceholderText: {
    color: '#888',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  btn: {
    flex: 1,
    backgroundColor: '#0af',
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: {
    color: '#000',
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#222',
    color: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 16,
  },
  saveBtn: {
    backgroundColor: '#0af',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
