import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

// Ollama API Service
class OllamaService {
  static BASE_URL = 'http://localhost:11434/api';

  static async generateDesign(roomData, userPrompt) {
    try {
      console.log('🔄 Sending request to Ollama...');
      
      const systemPrompt = `You are an expert interior design assistant. Analyze the room and user requirements to create optimal furniture arrangements.

ROOM DATA:
- Type: ${roomData.name}
- Dimensions: ${roomData.dimensions.width}m × ${roomData.dimensions.length}m × ${roomData.dimensions.height}m
- Features: ${roomData.features?.join(', ') || 'Standard room'}

USER REQUIREMENTS:
${userPrompt}

RESPONSE FORMAT: Return ONLY valid JSON array of furniture objects. Each object must have:
- name: string (furniture name)
- model_id: string (unique identifier)
- type: string (sofa, table, chair, bed, desk, bookshelf, cabinet)
- position: {x: number, y: number, z: number}
- rotation: number (degrees)
- dimensions: {width: number, depth: number, height: number}

CRITICAL: Ensure all furniture fits within room dimensions. Leave adequate walking space.`;

      const requestBody = {
        model: 'llama2', // or 'mistral', 'codellama' - whatever model you have
        prompt: systemPrompt,
        stream: false,
        options: {
          temperature: 0.7,
        }
      };

      const response = await fetch(`${this.BASE_URL}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Ollama response received');
      
      // Parse the JSON response from Ollama
      const responseText = data.response.trim();
      let furnitureArray;
      
      try {
        // Try to parse the JSON directly
        furnitureArray = JSON.parse(responseText);
      } catch (parseError) {
        console.log('❌ JSON parse failed, trying to extract JSON from text:', parseError);
        
        // Fallback: Try to extract JSON from text response
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          furnitureArray = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Could not parse furniture data from AI response');
        }
      }

      // Validate the response structure
      if (!Array.isArray(furnitureArray)) {
        throw new Error('AI response is not a valid array');
      }

      // Generate a design description based on the furniture
      const description = this.generateDescription(furnitureArray, roomData);
      
      return {
        furniture: furnitureArray,
        description: description,
        roomMetrics: this.calculateRoomMetrics(roomData)
      };

    } catch (error) {
      console.error('Ollama Service Error:', error);
      
      // Fallback to mock data if Ollama is not available
      if (error.message.includes('Network request failed') || error.message.includes('localhost')) {
        console.log('🔄 Ollama not available, using mock data');
        return this.getMockDesign(roomData, userPrompt);
      }
      
      throw error;
    }
  }

  static generateDescription(furniture, roomData) {
    const primaryItems = furniture.map(item => item.name || item.type).slice(0, 3);
    return `A well-designed ${roomData.name.toLowerCase()} featuring ${primaryItems.join(', ')} arranged for optimal space utilization and comfort. The layout maximizes the available ${roomData.dimensions.width}m × ${roomData.dimensions.length}m space while maintaining clear pathways and functional zones.`;
  }

  static calculateRoomMetrics(roomData) {
    const area = roomData.dimensions.width * roomData.dimensions.length;
    const volume = area * roomData.dimensions.height;
    return { area: area.toFixed(1), volume: volume.toFixed(1) };
  }

  static getMockDesign(roomData, userPrompt) {
    // Fallback mock data when Ollama is not available
    const mockDesigns = {
      livingRoom: {
        furniture: [
          { name: "Modern Sofa", model_id: "sofa_001", type: "sofa", position: { x: 1.2, y: 2.0, z: 0 }, rotation: 0, dimensions: { width: 2.0, depth: 0.9, height: 0.8 } },
          { name: "Coffee Table", model_id: "table_001", type: "table", position: { x: 2.0, y: 1.5, z: 0 }, rotation: 0, dimensions: { width: 1.2, depth: 0.6, height: 0.4 } },
          { name: "Accent Chair", model_id: "chair_001", type: "chair", position: { x: 3.0, y: 1.8, z: 0 }, rotation: 270, dimensions: { width: 0.7, depth: 0.7, height: 0.9 } },
          { name: "TV Cabinet", model_id: "cabinet_001", type: "cabinet", position: { x: 0.5, y: 1.0, z: 0 }, rotation: 0, dimensions: { width: 1.8, depth: 0.4, height: 0.6 } }
        ],
        description: "A comfortable living room layout with spacious seating area and entertainment center"
      },
      bedroom: {
        furniture: [
          { name: "Queen Bed", model_id: "bed_001", type: "bed", position: { x: 1.5, y: 1.8, z: 0 }, rotation: 0, dimensions: { width: 1.6, depth: 2.0, height: 0.5 } },
          { name: "Nightstand", model_id: "table_002", type: "table", position: { x: 0.8, y: 1.8, z: 0 }, rotation: 0, dimensions: { width: 0.5, depth: 0.4, height: 0.6 } },
          { name: "Dresser", model_id: "cabinet_002", type: "cabinet", position: { x: 2.5, y: 0.5, z: 0 }, rotation: 90, dimensions: { width: 1.2, depth: 0.5, height: 0.9 } },
          { name: "Reading Chair", model_id: "chair_002", type: "chair", position: { x: 0.8, y: 0.8, z: 0 }, rotation: 45, dimensions: { width: 0.7, depth: 0.7, height: 0.9 } }
        ],
        description: "A cozy bedroom arrangement with optimized sleeping and storage areas"
      }
    };

    const design = mockDesigns[roomData.type] || mockDesigns.livingRoom;
    return {
      ...design,
      roomMetrics: this.calculateRoomMetrics(roomData)
    };
  }
}

export default function AIDesignScreen({ route, navigation }) {
  const { roomData, customPrompt: initialPrompt } = route.params || {};
  
  const [userPrompt, setUserPrompt] = useState(initialPrompt || '');
  const [isLoading, setIsLoading] = useState(false);
  const [design, setDesign] = useState(null);

  const handleGenerateDesign = async () => {
    if (!userPrompt.trim()) {
      Alert.alert('Error', 'Please describe your design requirements');
      return;
    }

    if (!roomData) {
      Alert.alert('Error', 'No room data provided');
      return;
    }

    setIsLoading(true);
    setDesign(null);

    try {
      console.log('🎨 Generating design for:', roomData.name);
      const designResult = await OllamaService.generateDesign(roomData, userPrompt);
      setDesign(designResult);
      console.log('✅ Design generated successfully');
    } catch (error) {
      console.error('Design generation error:', error);
      Alert.alert(
        'Generation Error',
        error.message || 'Failed to generate design. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewVisualization = () => {
    if (design) {
      navigation.navigate('Visualization', {
        roomData,
        design
      });
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>AI Design Assistant</Text>
          <Text style={styles.subtitle}>
            Describe your ideal {roomData?.name?.toLowerCase() || 'room'} design
          </Text>
        </View>

        {/* Room Info Card */}
        {roomData && (
          <View style={styles.roomInfoCard}>
            <Text style={styles.roomInfoTitle}>Room Specifications</Text>
            <View style={styles.roomSpecs}>
              <Text style={styles.specItem}>
                📐 {roomData.dimensions.width}m × {roomData.dimensions.length}m × {roomData.dimensions.height}m
              </Text>
              <Text style={styles.specItem}>
                🏠 {roomData.name}
              </Text>
              {roomData.features && roomData.features.length > 0 && (
                <Text style={styles.specItem}>
                  ✨ {roomData.features.join(', ')}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Design Input */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Design Requirements</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Describe your design... (e.g., 'modern style with cozy seating', 'minimalist workspace', 'family-friendly layout')"
            value={userPrompt}
            onChangeText={setUserPrompt}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          
          <TouchableOpacity
            style={[
              styles.generateButton,
              isLoading && styles.generateButtonDisabled
            ]}
            onPress={handleGenerateDesign}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.generateButtonText}>Generate AI Design</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Design Result */}
        {design && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>AI-Generated Design</Text>
            
            <View style={styles.designHeader}>
              <Text style={styles.designDescription}>{design.description}</Text>
            </View>

            <View style={styles.furnitureList}>
              <Text style={styles.furnitureTitle}>Furniture Layout:</Text>
              {design.furniture.map((item, index) => (
                <View key={index} style={styles.furnitureItem}>
                  <View style={styles.furnitureHeader}>
                    <Text style={styles.furnitureName}>
                      {item.name || item.type}
                    </Text>
                    <Text style={styles.furnitureType}>
                      {item.type}
                    </Text>
                  </View>
                  <Text style={styles.furniturePosition}>
                    Position: ({item.position.x}m, {item.position.y}m) • Rotation: {item.rotation}°
                  </Text>
                  <Text style={styles.furnitureDimensions}>
                    Size: {item.dimensions.width}m × {item.dimensions.depth}m × {item.dimensions.height}m
                  </Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.visualizeButton}
              onPress={handleViewVisualization}
            >
              <Text style={styles.visualizeButtonText}>View 3D Visualization</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Design Tips</Text>
          <Text style={styles.tip}>• Be specific about style preferences</Text>
          <Text style={styles.tip}>• Mention any must-have furniture pieces</Text>
          <Text style={styles.tip}>• Consider lighting and traffic flow</Text>
          <Text style={styles.tip}>• Specify if you need workspace or storage</Text>
        </View>

        {/* Ollama Status */}
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>AI Engine Status</Text>
          <Text style={styles.statusText}>
            • Using Local Ollama LLM
          </Text>
          <Text style={styles.statusText}>
            • Model: llama2/mistral
          </Text>
          <Text style={styles.statusText}>
            • Response: {design ? 'Generated' : 'Ready'}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  roomInfoCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  roomInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  roomSpecs: {
    gap: 8,
  },
  specItem: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },
  inputCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    minHeight: 120,
    marginBottom: 20,
    backgroundColor: '#fafafa',
  },
  generateButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  generateButtonDisabled: {
    backgroundColor: '#ccc',
  },
  generateButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  designHeader: {
    marginBottom: 20,
  },
  designDescription: {
    fontSize: 16,
    lineHeight: 22,
    color: '#666',
    fontStyle: 'italic',
  },
  furnitureList: {
    marginBottom: 20,
  },
  furnitureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  furnitureItem: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  furnitureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  furnitureName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  furnitureType: {
    fontSize: 12,
    color: '#007AFF',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontWeight: '600',
  },
  furniturePosition: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  furnitureDimensions: {
    fontSize: 12,
    color: '#888',
  },
  visualizeButton: {
    backgroundColor: '#4CD964',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  visualizeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipsCard: {
    backgroundColor: '#e8f5e8',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#2d5016',
  },
  tip: {
    fontSize: 14,
    color: '#2d5016',
    marginBottom: 6,
    lineHeight: 20,
  },
  statusCard: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 8,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#ccc',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});