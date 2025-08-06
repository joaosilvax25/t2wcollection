// src/navigation/MainLayout.js
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Header from '../components/Header';
import MainTabNavigator from './MainTabNavigator';

export default function MainLayout() {
  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.content}>
        <MainTabNavigator />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1 },
  content:   { flex:1 }
});
