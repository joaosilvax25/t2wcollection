// src/screens/PremiumStoreScreen.js
import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';

const ITEMS = [
  {
    id: 'unitario',
    title: 'Estica-tempo Unitário',
    icon: <MaterialCommunityIcons name="clock-outline" size={32} color="#0af" />,
    price: 450
  },
  {
    id: 'bundle',
    title: 'Pacote de Poções',
    icon: <MaterialCommunityIcons name="beaker-outline" size={32} color="#0af" />,
    price: 1200
  },
  {
    id: 'premium',
    title: 'Assinatura Premium',
    icon: <AntDesign name="star" size={32} color="#0af" />,
    price: 2990
  },
];

export default function PremiumStoreScreen({ navigation }) {
  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <View style={styles.iconWrapper}>
        {item.icon}
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <TouchableOpacity style={styles.buyButton}>
        <AntDesign name="swapright" size={20} color="#fff" />
        <Text style={styles.price}>{item.price}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loja T2W MAX</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Lista de itens */}
      <FlatList
        data={ITEMS}
        keyExtractor={i => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#000' },
  header: {
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'center',
    paddingHorizontal:16,
    paddingTop:16,
    paddingBottom:8,
  },
  headerTitle: { color:'#fff', fontSize:20, fontWeight:'bold' },

  list: { padding:16 },
  item: {
    backgroundColor:'#111',
    borderRadius:8,
    padding:16,
    marginBottom:12,
    flexDirection:'row',
    alignItems:'center'
  },
  iconWrapper: {
    width:40, height:40,
    justifyContent:'center',
    alignItems:'center',
    marginRight:12
  },
  title: {
    flex:1,
    color:'#fff',
    fontSize:16,
    fontWeight:'600'
  },
  buyButton: {
    flexDirection:'row',
    alignItems:'center',
    backgroundColor:'#0af',
    borderRadius:6,
    paddingVertical:6,
    paddingHorizontal:8
  },
  price: {
    color:'#fff',
    marginLeft:4,
    fontWeight:'bold'
  }
});
