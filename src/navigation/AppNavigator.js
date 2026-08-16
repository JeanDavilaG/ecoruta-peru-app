import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import NewReportScreen from '../screens/NewReportScreen';
import ReportsListScreen from '../screens/ReportsListScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2E7D32' },
        headerTintColor: '#FFFFFF',
        headerTitleAlign: 'center',
        tabBarActiveTintColor: '#2E7D32',
        tabBarInactiveTintColor: '#888888',
        tabBarStyle: { height: 60, paddingBottom: 8, paddingTop: 6 },
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{ title: 'EcoRuta Perú' }}
      />
      <Tab.Screen
        name="NuevoReporte"
        component={NewReportScreen}
        options={{ title: 'Reportar' }}
      />
      <Tab.Screen
        name="MisReportes"
        component={ReportsListScreen}
        options={{ title: 'Historial' }}
      />
    </Tab.Navigator>
  );
}