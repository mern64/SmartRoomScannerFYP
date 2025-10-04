import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Room Scanner</Text>
      <Text style={styles.subtitle}>AI-Powered Interior Design</Text>
      
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('LiDARScan')}
      >
        <Text style={styles.cardTitle}>LiDAR Room Scan</Text>
        <Text style={styles.cardText}>Advanced 3D scanning with LiDAR technology</Text>
        <Text style={styles.cardBadge}>NEW</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('RoomScan')}
      >
        <Text style={styles.cardTitle}>Step 1: Room Setup</Text>
        <Text style={styles.cardText}>Select room template or enter dimensions manually</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('AIDesign')}
      >
        <Text style={styles.cardTitle}>Step 2: AI Design</Text>
        <Text style={styles.cardText}>Get AI-powered furniture arrangement suggestions</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('Visualization')}
      >
        <Text style={styles.cardTitle}>Step 3: Visualization</Text>
        <Text style={styles.cardText}>View your redesigned room in 3D</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.startButton}
        onPress={() => navigation.navigate('LiDARScan')}
      >
        <Text style={styles.startButtonText}>Start with LiDAR Scan</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('RoomScan')}
      >
        <Text style={styles.secondaryButtonText}>Manual Setup</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    color: '#666',
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    position: 'relative',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  cardText: {
    fontSize: 14,
    color: '#666',
  },
  cardBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FF3B30',
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  startButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 10,
  },
  startButtonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
});