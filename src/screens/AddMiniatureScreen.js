// src/screens/AddMiniatureScreen.js

import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../context/AuthContext';
import { listGalleries } from '../services/galleryService';
import { addMini, updateMini } from '../services/miniService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddMiniatureScreen({ navigation, route }) {
  const { user } = useContext(AuthContext);
  const editItem       = route.params?.editItem;
  const defaultGallery = route.params?.defaultGallery;

  const [galleries, setGalleries]             = useState([]);
  const [selectedGallery, setSelectedGallery] = useState(
    editItem?.galleryId ?? defaultGallery ?? ''
  );
  const [imageUri, setImageUri]       = useState(editItem?.imageUrl || null);
  const [name, setName]               = useState(editItem?.name || '');
  const [description, setDescription] = useState(editItem?.description || '');
  const [price, setPrice]             = useState(editItem?.price?.toString() || '');

  // carrega galerias do Firestore
  useEffect(() => {
    (async () => {
      if (!user) return;
      try {
        const list = await listGalleries(user.uid);
        setGalleries(list);
      } catch (e) {
        Alert.alert('Erro', e.message);
      }
    })();
  }, [user]);

  // configura título do header
  useEffect(() => {
    navigation.setOptions({
      title: editItem ? 'Editar Miniatura' : 'Nova Miniatura',
      headerShown: true,
    });
  }, [editItem]);

  const showAlert = msg => Alert.alert('Atenção', msg);

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Precisamos de permissão para usar a câmera!');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true, aspect: [4, 3], quality: 0.7,
    });
    if (!result.canceled && result.assets.length) {
      setImageUri(result.assets[0].uri);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Precisamos de permissão para acessar suas fotos!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true, aspect: [4, 3], quality: 0.7,
    });
    if (!result.canceled && result.assets.length) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!selectedGallery) {
      showAlert('Selecione uma galeria.');
      return;
    }
    if (!name.trim() || !price.trim()) {
      showAlert('Preencha nome e valor.');
      return;
    }
    try {
      if (editItem) {
        await updateMini(editItem.id, {
          galleryId:   selectedGallery,
          name:        name.trim(),
          price:       Number(price),
          imageUri,               // <-- aqui
          description: description.trim(),
        });
      } else {
        await addMini({
          owner:       user.uid,
          galleryId:   selectedGallery,
          name:        name.trim(),
          price:       Number(price),
          imageUri,               // <-- e aqui
          description: description.trim(),
        });
      }
      // para o streak
      await AsyncStorage.setItem('@justUploadedToday', 'true');
      navigation.goBack();
    } catch (e) {
      console.error('Erro ao salvar:', e);
      showAlert('Não foi possível salvar. Tente novamente.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.outer}
    >
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>
          {editItem ? 'Editar Miniatura' : 'Nova Miniatura'}
        </Text>

        {/* Seletor de Galeria */}
        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Selecione Galeria</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedGallery}
              onValueChange={setSelectedGallery}
              dropdownIconColor="#fff"
              style={styles.picker}
            >
              <Picker.Item label="-- Selecione Galeria --" value="" />
              {galleries.map(g => (
                <Picker.Item key={g.id} label={g.name} value={g.id} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Botões de imagem */}
        <View style={styles.photoButtons}>
          <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
            <Text style={styles.photoButtonText}>Tirar Foto</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
            <Text style={styles.photoButtonText}>Galeria</Text>
          </TouchableOpacity>
        </View>

        {/* Preview da imagem */}
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.imagePreview} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={{ color: '#888' }}>Sem foto selecionada</Text>
          </View>
        )}

        {/* Formulário */}
        <TextInput
          placeholder="Nome da Miniatura"
          placeholderTextColor="#888"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          placeholder="Descrição"
          placeholderTextColor="#888"
          style={[styles.input, { height: 80 }]}
          value={description}
          onChangeText={setDescription}
          multiline
        />
        <TextInput
          placeholder="Valor (R$)"
          placeholderTextColor="#888"
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
        />

        {/* Botões Salvar / Cancelar */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {editItem ? 'Atualizar' : 'Salvar Miniatura'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveButton, styles.cancelButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.saveButtonText}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    padding: 16,
    paddingBottom: 40,
    backgroundColor: '#000',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  pickerContainer: {
    marginBottom: 12,
  },
  pickerLabel: {
    color: '#fff',
    marginBottom: 4,
    marginLeft: 4,
  },
  pickerWrapper: {
    backgroundColor: '#222',
    borderRadius: 8,
  },
  picker: {
    color: '#fff',
  },
  photoButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  photoButton: {
    flex: 1,
    backgroundColor: '#0af',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  photoButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#222',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#222',
    color: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    fontSize: 16,
    height: 50,
  },
  saveButton: {
    backgroundColor: '#0af',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  cancelButton: {
    backgroundColor: '#444',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
