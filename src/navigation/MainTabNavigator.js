// src/navigation/MainTabNavigator.js
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// substituímos CollectionScreen por GalleriesScreen (grid de galerias)
import GalleriesScreen     from '../screens/GalleriesScreen';
import ChartScreen         from '../screens/ChartScreen';
import RankingScreen       from '../screens/RankingScreen';
import ProfileScreen       from '../screens/ProfileScreen';
import { AntDesign, Ionicons, FontAwesome5 } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#000' },
        tabBarActiveTintColor: '#0af',
        tabBarInactiveTintColor: '#888',
      }}
    >
      {/* 1. Coleção */}
      <Tab.Screen
        name="Coleção"
        component={GalleriesScreen}
        options={{
          tabBarIcon: ({ color, size }) =>
            <AntDesign name="appstore-o" size={size ?? 24} color={color} />
        }}
      />

      {/* 2. Gráficos */}
      <Tab.Screen
        name="Gráficos"
        component={ChartScreen}
        options={{
          tabBarIcon: ({ color, size }) =>
            <Ionicons name="bar-chart-outline" size={size ?? 24} color={color} />
        }}
      />

      {/* 3. Ranking */}
      <Tab.Screen
        name="Ranking"
        component={RankingScreen}
        options={{
          tabBarIcon: ({ color, size }) =>
            <Ionicons name="trophy-outline" size={size ?? 24} color={color} />
        }}
      />

      {/* 4. Perfil */}
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) =>
            <FontAwesome5 name="user-alt" size={size ?? 24} color={color} />
        }}
      />
    </Tab.Navigator>
  );
}
