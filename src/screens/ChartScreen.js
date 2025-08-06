// src/screens/ChartScreen.js

import React, { useState, useEffect, useRef, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { VictoryPie } from 'victory-native';      // ← import nativo correto
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

import { AuthContext } from '../context/AuthContext';
import { listMinis } from '../services/miniService';
import { listGalleries } from '../services/galleryService';

const screenWidth = Dimensions.get('window').width - 32;
const chartConfig = {
  backgroundColor: '#000',
  backgroundGradientFrom: '#000',
  backgroundGradientTo: '#000',
  decimalPlaces: 2,
  color: (opacity = 1) => `rgba(10,255,255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(200,200,200, ${opacity})`,
  style: { borderRadius: 16 },
  propsForDots: { r: '4', strokeWidth: '2', stroke: '#0af' },
};

const PERIODS = [
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '1Y', days: 365 },
];

export default function ChartScreen() {
  const { user } = useContext(AuthContext);
  const [period, setPeriod] = useState(PERIODS[0]);
  const [labels, setLabels] = useState([]);
  const [dataPoints, setDataPoints] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [victoryPieData, setVictoryPieData] = useState([]);
  const [totalValue, setTotalValue] = useState(0);
  const [delta24h, setDelta24h] = useState(0);
  const [delta7d, setDelta7d] = useState(0);
  const [galleries, setGalleries] = useState([]);

  const chartRef = useRef();

  // carrega galerias
  useEffect(() => {
    if (!user) return;
    listGalleries(user.uid)
      .then(setGalleries)
      .catch(e => Alert.alert('Erro', e.message));
  }, [user]);

  // recarrega dados ao mudar período ou usuário
  useEffect(() => {
    if (user) loadData();
  }, [period, user]);

  async function loadData() {
    try {
      const allMinis = await listMinis(user.uid);
      const minis = allMinis.map(m => ({
        ...m,
        ts: m.createdAt.toDate().getTime(),
      }));

      const now = Date.now();
      const since = now - period.days * 24 * 3600 * 1000;

      // linha acumulada
      const filtered = minis
        .filter(m => m.ts >= since)
        .sort((a, b) => a.ts - b.ts);

      let cum = 0;
      const l = [], d = [];
      filtered.forEach(item => {
        cum += Number(item.price) || 0;
        const date = new Date(item.ts);
        const day = String(date.getDate()).padStart(2, '0');
        const mon = String(date.getMonth()+1).padStart(2, '0');
        l.push(`${day}/${mon}`);
        d.push(cum);
      });
      setLabels(l);
      setDataPoints(d);
      setTotalValue(cum);

      // variações
      let before1d = 0, before7d = 0;
      const oneDayAgo = now - 24*3600*1000;
      const sevenDaysAgo = now - 7*24*3600*1000;
      minis.forEach(item => {
        if (item.ts <= oneDayAgo) before1d += Number(item.price)||0;
        if (item.ts <= sevenDaysAgo) before7d += Number(item.price)||0;
      });
      setDelta24h(before1d > 0 ? ((cum - before1d)/before1d)*100 : 0);
      setDelta7d(before7d > 0 ? ((cum - before7d)/before7d)*100 : 0);

      // pizza por galeria
      const map = {};
      filtered.forEach(item => {
        map[item.galleryId] = (map[item.galleryId]||0) + Number(item.price)||0;
      });
      const COLORS = ['#FF6384','#36A2EB','#FFCE56','#4BC0C0','#9966FF','#FF9F40'];
      const pie = Object.entries(map).map(([galId,val],i) => {
        const gal = galleries.find(g=>g.id===galId);
        return {
          name: gal?.name || 'Outros',
          population: val,
          color: COLORS[i % COLORS.length],
          legendFontColor: '#fff',
          legendFontSize: 12,
        };
      });
      setPieData(pie);
      setVictoryPieData(pie.map(p => ({ x: p.name, y: p.population })));

    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  }

  const exportChart = async () => {
    try {
      const uri = await captureRef(chartRef, { format: 'png', quality: 0.8 });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Compartilhamento não disponível');
        return;
      }
      await Sharing.shareAsync(uri);
    } catch (e) {
      Alert.alert('Erro ao exportar:', e.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <Text style={styles.title}>Meu Portfólio</Text>
      <Text style={styles.kpi}>Valor Total: R$ {totalValue.toFixed(2)}</Text>
      <Text style={styles.kpiDelta}>
        Δ24h: {delta24h>=0?'+':''}{delta24h.toFixed(2)}% Δ7d: {delta7d>=0?'+':''}{delta7d.toFixed(2)}%
      </Text>

      <View style={styles.periods}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p.label}
            style={[styles.periodBtn, p.label===period.label && styles.periodBtnActive]}
            onPress={()=>setPeriod(p)}
          >
            <Text style={[styles.periodText, p.label===period.label && styles.periodTextActive]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View ref={chartRef} collapsable={false}>
        <Text style={[styles.title, { marginTop: 16 }]}>Evolução</Text>
        {dataPoints.length > 0
          ? <LineChart
              data={{ labels, datasets: [{ data: dataPoints }] }}
              width={screenWidth} height={220}
              chartConfig={chartConfig} style={styles.chart} bezier
            />
          : <Text style={styles.empty}>Cadastre ao menos uma mini neste período.</Text>
        }

        <Text style={[styles.title, { marginTop: 24 }]}>Distribuição por Galeria</Text>
        {victoryPieData.length > 0
          ? <View style={{ alignItems: 'center', marginTop: 8 }}>
              <VictoryPie
                data={victoryPieData}
                width={screenWidth}
                height={220}
                innerRadius={50}
                labelRadius={80}
                colorScale={pieData.map(i => i.color)}
                style={{ labels: { fill: '#fff', fontSize: 12 } }}
              />
            </View>
          : <Text style={styles.empty}>— Sem dados para pizza —</Text>
        }
      </View>

      <TouchableOpacity style={styles.exportBtn} onPress={exportChart}>
        <Text style={styles.exportText}>Exportar Gráfico</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#000' },
  content:   { padding:16, paddingBottom:40 },
  title:     { color:'#fff', fontSize:20, fontWeight:'bold', textAlign:'center' },
  kpi:       { color:'#0af', fontSize:18, textAlign:'center', marginTop:4 },
  kpiDelta:  { color:'#ccc', fontSize:14, textAlign:'center', marginTop:4 },
  periods:   { flexDirection:'row', justifyContent:'center', marginTop:12 },
  periodBtn: { paddingHorizontal:12, paddingVertical:6, marginHorizontal:4, borderRadius:8, borderWidth:1, borderColor:'#444' },
  periodBtnActive: { backgroundColor:'#0af', borderColor:'#0af' },
  periodText:     { color:'#888', fontSize:14 },
  periodTextActive:{ color:'#000' },
  chart:     { borderRadius:16, marginTop:8 },
  empty:     { color:'#888', textAlign:'center', marginTop:40 },
  exportBtn: {
    marginTop:24, backgroundColor:'#0af',
    paddingVertical:12, borderRadius:8,
    alignItems:'center'
  },
  exportText:{ color:'#000', fontWeight:'bold', fontSize:16 },
});
