// src/screens/MiniDetailScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-chart-kit';
import { useIsFocused } from '@react-navigation/native';
import TopBar from '../components/TopBar';
import { AntDesign } from '@expo/vector-icons';

const PERIODS = [
  { key: '1M', label: '1M', days: 30 },
  { key: '3M', label: '3M', days: 90 },
  { key: '1Y', label: '1Y', days: 365 },
  { key: 'ALL', label: 'All', days: Infinity },
];

export default function MiniDetailScreen({ route, navigation }) {
  const { itemId, itemName } = route.params;
  const isFocused = useIsFocused();

  const [history, setHistory] = useState([]); // [{ date: Date, value: Number }, …]
  const [period, setPeriod] = useState('ALL');
  const [labels, setLabels] = useState([]);
  const [values, setValues] = useState([]);
  const [delta, setDelta] = useState(0);

  // 1) Carrega os dados da mini e gera um histórico stub
  useEffect(() => {
    if (!isFocused) return;
    (async () => {
      const raw = await AsyncStorage.getItem('@minis');
      const list = raw ? JSON.parse(raw) : [];
      const item = list.find(m => m.id === itemId);
      if (!item) return;

      // **STUB**: aqui você deve buscar seu histórico real
      // por enquanto: um ponto na data de compra e outro hoje
      const purchaseDate = new Date(parseInt(item.id, 10));
      const purchasePrice = Number(item.price);
      const now = new Date();
      const currentPrice = purchasePrice; // ou buscar média global
      setHistory([
        { date: purchaseDate, value: purchasePrice },
        { date: now,          value: currentPrice },
      ]);
    })();
  }, [isFocused]);

  // 2) Re-filtra e recalcula labels/values/delta sempre que history ou period mudar
  useEffect(() => {
    if (!history.length) return;
    const cutoff = new Date().getTime() - (PERIODS.find(p=>p.key===period).days * 24*3600*1000);
    const filtered = history.filter(pt => 
      period === 'ALL' || pt.date.getTime() >= cutoff
    );
    // se apenas 1 ponto, ampliar para dois (evita erro)
    const pts = filtered.length > 1 ? filtered : history.slice(-2);
    const l = pts.map(pt => 
      `${pt.date.getDate().toString().padStart(2,'0')}/` +
      `${(pt.date.getMonth()+1).toString().padStart(2,'0')}`
    );
    const v = pts.map(pt => pt.value);
    setLabels(l);
    setValues(v);

    // variação do primeiro para o último
    const change = ((v[v.length-1] - v[0]) / v[0]) * 100;
    setDelta(change);
  }, [history, period]);

  const screenWidth = Dimensions.get('window').width - 32;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* TopBar */}
      <TopBar level={0} streak={0} xp={0} energy={0} />

      {/* Header: Nome da Miniatura + botão back */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="arrowleft" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{itemName}</Text>
      </View>

      {/* KPI */}
      <Text style={styles.kpi}>Preço Atual: R$ {values.slice(-1)[0]?.toFixed(2) || '0.00'}</Text>
      <Text style={styles.kpiDelta}>
        {delta >= 0 ? '+' : ''}{delta.toFixed(2)}%
      </Text>

      {/* Seletor de períodos */}
      <View style={styles.periods}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p.key}
            style={[
              styles.periodBtn,
              period === p.key && styles.periodBtnActive
            ]}
            onPress={() => setPeriod(p.key)}
          >
            <Text style={[
              styles.periodText,
              period === p.key && styles.periodTextActive
            ]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Gráfico */}
      {values.length > 1 ? (
        <LineChart
          data={{ labels, datasets: [{ data: values }] }}
          width={screenWidth}
          height={300}
          chartConfig={{
            backgroundColor: '#000',
            backgroundGradientFrom: '#000',
            backgroundGradientTo: '#000',
            decimalPlaces: 2,
            color: (opacity=1)=>`rgba(10,255,255,${opacity})`,
            labelColor: (opacity=1)=>`rgba(200,200,200,${opacity})`,
            style: { borderRadius: 16 },
            propsForDots: { r:'4', strokeWidth:'2', stroke:'#0af' },
          }}
          style={{ marginTop: 16, borderRadius: 16 }}
          bezier
        />
      ) : (
        <Text style={styles.empty}>
          Não há dados suficientes para este período.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#000' },
  content:   { padding:16, paddingBottom:40 },
  header:    { flexDirection:'row', alignItems:'center', marginBottom:12 },
  headerTitle: {
    color:'#fff', fontSize:20, fontWeight:'bold', marginLeft:12
  },
  kpi:       { color:'#0af', fontSize:18, textAlign:'center' },
  kpiDelta:  { color:'#ccc', fontSize:14, textAlign:'center', marginBottom:12 },
  periods:   { flexDirection:'row', justifyContent:'center', marginTop:12 },
  periodBtn: {
    paddingHorizontal:12, paddingVertical:6, marginHorizontal:4,
    borderRadius:6, backgroundColor:'#222'
  },
  periodBtnActive: {
    backgroundColor:'#0af'
  },
  periodText: {
    color:'#888', fontSize:14
  },
  periodTextActive: {
    color:'#000', fontWeight:'bold'
  },
  empty:     { color:'#888', textAlign:'center', marginTop:20 }
});
