import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import RoomScanScreen from './src/screens/RoomScanScreen';
import AIDesignScreen from './src/screens/AIDesignScreen';
import VisualizationScreen from './src/screens/VisualizationScreen';
import LiDARScanScreen from './src/screens/LidarScanScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'Smart Room Scanner' }}
        />
        <Stack.Screen 
          name="RoomScan" 
          component={RoomScanScreen}
          options={{ title: 'Room Scanning' }}
        />
        <Stack.Screen 
          name="AIDesign" 
          component={AIDesignScreen}
          options={{ title: 'AI Design Assistant' }}
        />
        <Stack.Screen 
          name="Visualization" 
          component={VisualizationScreen}
          options={{ title: '3D Visualization' }}
        />
      <Stack.Screen 
        name="LiDARScan" 
        component={LiDARScanScreen}
        options={{ title: 'LiDAR Scanning' }}
      />
      </Stack.Navigator>
    </NavigationContainer>
  );
}