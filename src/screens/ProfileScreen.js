// src/screens/ProfileScreen.js
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Image,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Button,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { loadProfile, saveProfile } from '../services/userService';

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useContext(AuthContext);

  // Perfil
  const [username, setUsername] = useState('');
  const [bio, setBio]           = useState('');
  const [avatarUri, setAvatarUri] = useState(null);
  const [coverUri, setCoverUri]   = useState(null);

  // Seguidores/Seguindo
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);

  // Itens recentes
  const [minis, setMinis] = useState([]);

  // Modal de edição
  const [modalVisible, setModalVisible] = useState(false);
  const [draftName, setDraftName]       = useState('');
  const [draftBio, setDraftBio]         = useState('');

  // Carrega perfil do Firestore e minis locais
  useEffect(() => {
    (async () => {
      if (!user) return;
      const data = await loadProfile(user.uid);
      setUsername(data.username || '');
      setBio(data.bio || '');
      setAvatarUri(data.avatarUrl || null);
      setCoverUri(data.coverUrl || null);

      // Carrega minis locais
      const raw = await AsyncStorage.getItem('@minis');
      setMinis(raw ? JSON.parse(raw) : []);

      // Se tiver contagem no Firestore
      setFollowers(data.followersCount || 0);
      setFollowing(data.followingCount || 0);
    })();
  }, [user]);

  // Upload imediato de avatar/capa
  const pickAndSave = async (type) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'Precisamos de acesso às suas fotos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: type === 'cover' ? [16, 9] : [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      if (type === 'avatar') setAvatarUri(uri);
      else setCoverUri(uri);
      // Salva no Firestore + Storage
      await saveProfile(user.uid, {
        username,
        bio,
        avatarUri: type === 'avatar' ? uri : avatarUri,
        coverUri: type === 'cover' ? uri : coverUri,
      });
    }
  };

  // Navega para tela de amigos
  const viewFollowing = () => navigation.navigate('Friends', { mode: 'following' });
  const viewFollowers = () => navigation.navigate('Friends', { mode: 'followers' });

  // Estatísticas
  const totalMinis = minis.length;
  const mostExpensive = minis.reduce(
    (best, m) => {
      const price = Number(m.price) || 0;
      return price > best.price ? { price, name: m.name } : best;
    },
    { price: 0, name: '' }
  );

  return (
    <>
      {/* Modal de edição */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TextInput
              placeholder="Nome"
              placeholderTextColor="#888"
              value={draftName}
              onChangeText={setDraftName}
              style={styles.modalInput}
            />
            <TextInput
              placeholder="Bio"
              placeholderTextColor="#888"
              value={draftBio}
              onChangeText={setDraftBio}
              style={[styles.modalInput, { height: 80 }]}
              multiline
            />
            <Button
              title="Salvar"
              onPress={async () => {
                await saveProfile(user.uid, {
                  username: draftName,
                  bio: draftBio,
                  avatarUri,
                  coverUri,
                });
                setUsername(draftName);
                setBio(draftBio);
                setModalVisible(false);
              }}
            />
            <Button
              title="Cancelar"
              color="#888"
              onPress={() => setModalVisible(false)}
            />
          </View>
        </View>
      </Modal>

      <FlatList
        style={styles.container}
        data={minis.slice(0, 4)}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        ListHeaderComponent={() => (
          <>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {/* Capa + Logout */}
            <View style={styles.coverWrapper}>
              <TouchableOpacity
                style={styles.cover}
                activeOpacity={0.8}
                onPress={() => pickAndSave('cover')}
              >
                {coverUri ? (
                  <Image source={{ uri: coverUri }} style={styles.coverImage} />
                ) : (
                  <View style={styles.coverPlaceholder}>
                    <Ionicons name="image-outline" size={36} color="#888" />
                    <Text style={styles.coverText}>Adicionar capa</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.settings} onPress={signOut}>
                <Ionicons name="exit-outline" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Avatar + Nome/Bio + editar */}
            <View style={styles.profileRow}>
              <TouchableOpacity onPress={() => pickAndSave('avatar')}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatar} />
                ) : (
                  <Ionicons name="person-circle-outline" size={80} color="#888" />
                )}
              </TouchableOpacity>
              <View style={styles.userInfo}>
                <View style={{ flexDirection:'row', alignItems:'center' }}>
                  <Text style={styles.username}>{username}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setDraftName(username);
                      setDraftBio(bio);
                      setModalVisible(true);
                    }}
                    style={{ marginLeft: 8 }}
                  >
                    <Ionicons name="pencil-outline" size={18} color="#0af" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.subtext}>{bio}</Text>
              </View>
            </View>

            {/* Estatísticas: minis / seguindo / seguidores */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{totalMinis}</Text>
                <Text style={styles.statLabel}>Minis</Text>
              </View>

              <TouchableOpacity style={styles.statBox} onPress={viewFollowing}>
                <Text style={styles.statValue}>{following}</Text>
                <Text style={styles.statLabel}>Seguindo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.statBox} onPress={viewFollowers}>
                <Text style={styles.statValue}>{followers}</Text>
                <Text style={styles.statLabel}>Seguidores</Text>
              </TouchableOpacity>
            </View>

            {/* Botão futuro “Adicionar Amigos” */}
            <TouchableOpacity style={styles.followBtn}>
              <Text style={styles.followText}>Adicionar Amigos</Text>
            </TouchableOpacity>

            {/* Visão geral */}
            <Text style={styles.sectionTitle}>Visão geral</Text>
            <View style={styles.overviewRow}>
              <View style={styles.overviewBox}>
                <Ionicons name="cube-outline" size={24} color="#0af" />
                <Text style={styles.overviewValue}>{totalMinis}</Text>
                <Text style={styles.overviewLabel}>Total de minis</Text>
              </View>
              <View style={styles.overviewBox}>
                <Ionicons name="pricetag-outline" size={24} color="#0af" />
                <Text style={styles.overviewValue}>
                  R$ {mostExpensive.price.toFixed(2)}
                </Text>
                <Text style={styles.overviewLabel}>
                  Mais cara{mostExpensive.name ? ` (${mostExpensive.name})` : ''}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Itens recentes</Text>
          </>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.itemImage} />
            ) : (
              <View style={[styles.itemImage, { backgroundColor: '#222' }]} />
            )}
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemPrice}>
              R$ {Number(item.price).toFixed(2)}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>— Sem itens —</Text>}
        contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 16 }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#000' },
  coverWrapper:   { position: 'relative' },
  cover:          { height:140, backgroundColor:'#333', overflow:'hidden' },
  coverImage:     { width:'100%', height:'100%' },
  coverPlaceholder:{ flex:1, justifyContent:'center', alignItems:'center' },
  coverText:      { color:'#888', marginTop:4 },
  settings:       { position:'absolute', top:12, right:16 },

  profileRow:     { flexDirection:'row', alignItems:'center', padding:16 },
  avatar:         { width:80, height:80, borderRadius:40, marginRight:16 },
  userInfo:       { flex:1 },
  username:       { color:'#fff', fontSize:20, fontWeight:'bold' },
  subtext:        { color:'#ccc', fontSize:14, marginTop:4 },

  statsRow:       { flexDirection:'row', justifyContent:'space-around', marginVertical:12 },
  statBox:        { alignItems:'center' },
  statValue:      { color:'#0af', fontSize:18, fontWeight:'bold' },
  statLabel:      { color:'#ccc', fontSize:12 },

  followBtn:      { marginHorizontal:16, marginBottom:16, borderWidth:1, borderColor:'#0af', borderRadius:8, paddingVertical:8, alignItems:'center' },
  followText:     { color:'#0af', fontSize:14, fontWeight:'600' },

  sectionTitle:   { color:'#fff', fontSize:18, fontWeight:'600', marginHorizontal:16, marginTop:8 },
  overviewRow:    { flexDirection:'row', padding:16, justifyContent:'space-between' },
  overviewBox:    { flex:1, alignItems:'center', padding:12, backgroundColor:'#111', borderRadius:8, marginHorizontal:4 },
  overviewValue:  { color:'#0af', fontSize:16, fontWeight:'bold', marginTop:4 },
  overviewLabel:  { color:'#ccc', fontSize:12, textAlign:'center', marginTop:4 },

  itemCard:       { flex:1, backgroundColor:'#111', borderRadius:8, marginBottom:16, marginHorizontal:4, padding:8 },
  itemImage:      { width:'100%', height:100, borderRadius:8 },
  itemName:       { color:'#fff', marginTop:8, fontSize:14, fontWeight:'600' },
  itemPrice:      { color:'#0af', fontSize:12, marginTop:4 },
  empty:          { color:'#888', textAlign:'center', marginTop:20 },

  modalOverlay:   { flex:1, backgroundColor:'rgba(0,0,0,0.6)', justifyContent:'center', padding:20 },
  modalContent:   { backgroundColor:'#111', borderRadius:8, padding:16 },
  modalInput:     { backgroundColor:'#222', color:'#fff', borderRadius:4, padding:8, marginBottom:12 },
});
