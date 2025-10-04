import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert, TextInput, ScrollView } from 'react-native';
import { ROOM_TEMPLATES } from '../utils/constants';

export default function RoomScanScreen({ navigation }) {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [roomDimensions, setRoomDimensions] = useState({
    width: '',
    length: '',
    height: '',
  });

  const handleRoomSelect = (roomType) => {
    setSelectedRoom(roomType);
    const template = ROOM_TEMPLATES[roomType];
    setRoomDimensions({
      width: template.dimensions.width.toString(),
      length: template.dimensions.length.toString(),
      height: template.dimensions.height.toString(),
    });
  };

  const handleProceed = () => {
    if (!selectedRoom && !roomDimensions.width) {
      Alert.alert('Error', 'Please select a room template or enter custom dimensions');
      return;
    }

    const roomData = selectedRoom 
      ? ROOM_TEMPLATES[selectedRoom]
      : {
          name: 'Custom Room',
          dimensions: {
            width: parseFloat(roomDimensions.width),
            length: parseFloat(roomDimensions.length),
            height: parseFloat(roomDimensions.height),
          },
          windows: 1,
          doors: 1,
          type: 'custom'
        };

    navigation.navigate('AIDesign', {
      roomData,
      customPrompt,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>Select Room Template</Text>
      
      <View style={styles.templateContainer}>
        {Object.keys(ROOM_TEMPLATES).map((roomType) => (
          <TouchableOpacity
            key={roomType}
            style={[
              styles.templateButton,
              selectedRoom === roomType && styles.selectedTemplate,
            ]}
            onPress={() => handleRoomSelect(roomType)}
          >
            <Text style={styles.templateText}>
              {ROOM_TEMPLATES[roomType].name}
            </Text>
            <Text style={styles.templateDimensions}>
              {ROOM_TEMPLATES[roomType].dimensions.width}m x {ROOM_TEMPLATES[roomType].dimensions.length}m
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Or Enter Custom Dimensions</Text>
      
      <View style={styles.dimensionsCard}>
        <View style={styles.dimensionInputs}>
          <TextInput
            style={styles.dimensionInput}
            placeholder="Width (m)"
            value={roomDimensions.width}
            onChangeText={(text) => setRoomDimensions({...roomDimensions, width: text})}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.dimensionInput}
            placeholder="Length (m)"
            value={roomDimensions.length}
            onChangeText={(text) => setRoomDimensions({...roomDimensions, length: text})}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.dimensionInput}
            placeholder="Height (m)"
            value={roomDimensions.height}
            onChangeText={(text) => setRoomDimensions({...roomDimensions, height: text})}
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Additional Requirements</Text>
      <TextInput
        style={styles.promptInput}
        placeholder="Describe any specific requirements..."
        value={customPrompt}
        onChangeText={setCustomPrompt}
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity style={styles.proceedButton} onPress={handleProceed}>
        <Text style={styles.proceedButtonText}>Proceed to AI Design</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#333',
  },
  templateContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  templateButton: {
    width: '48%',
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedTemplate: {
    borderColor: '#007AFF',
    backgroundColor: '#e3f2fd',
  },
  templateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  templateDimensions: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  dimensionsCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  dimensionInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dimensionInput: {
    flex: 1,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    backgroundColor: 'white',
  },
  promptInput: {
    backgroundColor: 'white',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  proceedButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 30,
  },
  proceedButtonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
});