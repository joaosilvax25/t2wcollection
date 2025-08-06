// src/navigation/AppNavigator.js
import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AuthContext, AuthProvider } from '../context/AuthContext';

import LoginScreen              from '../screens/LoginScreen';
import SignUpScreen             from '../screens/SignUpScreen';
import ForgotPasswordScreen     from '../screens/ForgotPasswordScreen';
import MainLayout               from './MainLayout';
import GalleriesScreen          from '../screens/GalleriesScreen';
import CreateGalleryScreen      from '../screens/CreateGalleryScreen';
import CollectionListScreen     from '../screens/CollectionListScreen';
import MiniDetailScreen         from '../screens/MiniDetailScreen';
import StreakDetailScreen       from '../screens/StreakDetailScreen';
import AchievementsSelectScreen from '../screens/AchievementsSelectScreen';
import PremiumStoreScreen       from '../screens/PremiumStoreScreen';
import SocialFeedScreen         from '../screens/SocialFeedScreen';
import CreatePostScreen         from '../screens/CreatePostScreen';
import AddMiniatureScreen       from '../screens/AddMiniatureScreen';
import ProfileScreen            from '../screens/ProfileScreen';
import FriendsScreen            from '../screens/FriendsScreen'; // --- import da nova tela

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null; // pode ser um SplashScreen

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user == null ? (
        // fluxo de autenticação
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </>
      ) : (
        // fluxo principal
        <>
          {/* Bottom Tabs */}
          <Stack.Screen name="Main" component={MainLayout} />

          {/* Galerias CRUD */}
          <Stack.Screen name="Galleries" component={GalleriesScreen} />
          <Stack.Screen
            name="CreateGallery"
            component={CreateGalleryScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'Nova Galeria',
            }}
          />
          <Stack.Screen
            name="CollectionList"
            component={CollectionListScreen}
            options={({ route }) => ({
              headerShown: true,
              title: route.params?.title ?? 'Minha Coleção',
            })}
          />

          {/* Miniatura Detalhe e Streak */}
          <Stack.Screen name="MiniDetail" component={MiniDetailScreen} />
          <Stack.Screen name="StreakDetail" component={StreakDetailScreen} />

          {/* Conquistas */}
          <Stack.Screen
            name="AchievementsSelect"
            component={AchievementsSelectScreen}
          />

          {/* Loja Premium */}
          <Stack.Screen name="PremiumStore" component={PremiumStoreScreen} />

          {/* Feed Social */}
          <Stack.Screen name="SocialFeed" component={SocialFeedScreen} />
          <Stack.Screen
            name="CreatePost"
            component={CreatePostScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'Novo Post',
            }}
          />

          {/* Adicionar / Editar Miniatura */}
          <Stack.Screen
            name="AddMiniature"
            component={AddMiniatureScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              title: 'Nova Miniatura',
            }}
          />

          {/* Perfil e Logout */}
          <Stack.Screen name="Profile" component={ProfileScreen} />

          {/* **Nova** tela de amigos (seguindo / seguidores) */}
          <Stack.Screen
            name="Friends"
            component={FriendsScreen}
            options={({ route }) => ({
              headerShown: true,
              title:
                route.params?.mode === 'following'
                  ? 'Seguindo'
                  : 'Seguidores',
            })}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
