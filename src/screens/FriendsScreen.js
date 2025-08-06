// src/screens/FriendsScreen.js
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import {
  listFollowing,
  listFollowers,
  fetchUserProfile,
} from '../services/followService';
import { Ionicons } from '@expo/vector-icons';

export default function FriendsScreen({ route, navigation }) {
  const { user } = useContext(AuthContext);
  const mode = route.params.mode; // 'following' ou 'followers'
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigation.setOptions({ title: mode==='following' ? 'Seguindo' : 'Seguidores', headerShown:true });
    (async () => {
      try {
        const uids = mode==='following'
          ? await listFollowing(user.uid)
          : await listFollowers(user.uid);
        // buscar perfil de cada uid
        const profiles = await Promise.all(
          uids.map(uid => fetchUserProfile(uid))
        );
        setList(profiles.filter(Boolean));
      } catch(e) {
        Alert.alert('Erro', e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [mode, user]);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#0af"/>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={list}
        keyExtractor={u => u.id}
        ItemSeparatorComponent={() => <View style={styles.sep}/>}
        ListEmptyComponent={() => (
          <Text style={styles.empty}>
            {mode==='following'
              ? 'Você não segue ninguém ainda.'
              : 'Ninguém ainda segue você.'}
          </Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Ionicons name="person-circle-outline" size={40} color="#888"/>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name||item.email||item.id}</Text>
              {/* aqui você pode mostrar mais, p.ex. stats ou localização */}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#000', padding:16 },
  center:    { flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'#000' },
  row:       { flexDirection:'row', alignItems:'center', paddingVertical:12 },
  info:      { marginLeft:12 },
  name:      { color:'#fff', fontSize:16 },
  sep:       { height:1, backgroundColor:'#222' },
  empty:     { color:'#888', textAlign:'center', marginTop:20 },
});
