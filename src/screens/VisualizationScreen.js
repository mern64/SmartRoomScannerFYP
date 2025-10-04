import React from 'react';
import { View, StyleSheet, Text, Dimensions, ScrollView } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function VisualizationScreen({ route }) {
  const { roomData, design } = route.params || {};

  if (!roomData || !design) {
    return (
      <View style={styles.container}>
        <Text>No design data available. Please generate a design first.</Text>
      </View>
    );
  }

  // Simple 2D top-down view
  const renderTopDownView = () => {
    const roomWidth = Math.min(width - 100, roomData.dimensions.width * 50); // Scale for visualization
    const roomHeight = roomData.dimensions.length * (roomWidth / roomData.dimensions.width);
    
    return (
      <View style={styles.topDownContainer}>
        <Text style={styles.vizSubtitle}>Top-Down Layout View</Text>
        <View 
          style={[
            styles.roomOutline,
            { width: roomWidth, height: roomHeight }
          ]}
        >
          {design.furniture.map((item, index) => {
            const left = (item.position.x / roomData.dimensions.width) * roomWidth;
            const top = (item.position.y / roomData.dimensions.length) * roomHeight;
            
            return (
              <View
                key={index}
                style={[
                  styles.furnitureItem,
                  {
                    left: left - 15,
                    top: top - 15,
                    backgroundColor: getFurnitureColor(item.type)
                  }
                ]}
              >
                <Text style={styles.furnitureLabel}>
                  {item.type.charAt(0).toUpperCase()}
                </Text>
              </View>
            );
          })}
        </View>
        
        <View style={styles.legend}>
          <Text style={styles.legendTitle}>Legend:</Text>
          <View style={styles.legendItems}>
            {design.furniture.map((item, index) => (
              <View key={index} style={styles.legendItem}>
                <View 
                  style={[
                    styles.legendColor,
                    { backgroundColor: getFurnitureColor(item.type) }
                  ]} 
                />
                <Text style={styles.legendText}>{item.type}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const getFurnitureColor = (type) => {
    const colors = {
      sofa: '#FF6B6B',
      table: '#4ECDC4', 
      chair: '#45B7D1',
      bed: '#96CEB4',
      desk: '#FFEAA7',
      bookshelf: '#DDA0DD',
      cabinet: '#98D8C8'
    };
    return colors[type] || '#BBBBBB';
  };

  const calculateRoomMetrics = () => {
    const area = roomData.dimensions.width * roomData.dimensions.length;
    const volume = area * roomData.dimensions.height;
    return { area, volume };
  };

  const metrics = calculateRoomMetrics();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Room Design Visualization</Text>
      
      <View style={styles.visualizationCard}>
        {renderTopDownView()}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Design Summary</Text>
        <Text style={styles.description}>{design.description}</Text>
        
        <Text style={styles.furnitureListTitle}>Furniture Layout:</Text>
        {design.furniture.map((item, index) => (
          <View key={index} style={styles.furnitureDetail}>
            <Text style={styles.furnitureItemText}>
              • {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Text>
            <Text style={styles.furniturePosition}>
              Position: ({item.position.x.toFixed(1)}m, {item.position.y.toFixed(1)}m)
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.roomInfoCard}>
        <Text style={styles.infoTitle}>Room Specifications</Text>
        <View style={styles.roomSpecs}>
          <Text style={styles.specItem}>Type: <Text style={styles.specValue}>{roomData.name}</Text></Text>
          <Text style={styles.specItem}>Dimensions: <Text style={styles.specValue}>{roomData.dimensions.width}m × {roomData.dimensions.length}m</Text></Text>
          <Text style={styles.specItem}>Height: <Text style={styles.specValue}>{roomData.dimensions.height}m</Text></Text>
          <Text style={styles.specItem}>Area: <Text style={styles.specValue}>{metrics.area.toFixed(1)}m²</Text></Text>
          <Text style={styles.specItem}>Volume: <Text style={styles.specValue}>{metrics.volume.toFixed(1)}m³</Text></Text>
        </View>
      </View>

      <View style={styles.tipsCard}>
        <Text style={styles.infoTitle}>Design Tips</Text>
        <Text style={styles.tip}>• Ensure at least 0.5m clearance around furniture</Text>
        <Text style={styles.tip}>• Consider natural light from windows</Text>
        <Text style={styles.tip}>• Maintain clear pathways for movement</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  visualizationCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  vizSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 15,
    color: '#555',
  },
  topDownContainer: {
    alignItems: 'center',
  },
  roomOutline: {
    backgroundColor: '#f8f9fa',
    borderWidth: 3,
    borderColor: '#333',
    borderRadius: 8,
    marginBottom: 20,
    position: 'relative',
    minHeight: 150,
  },
  furnitureItem: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  furnitureLabel: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  legend: {
    width: '100%',
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  infoCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
  },
  roomInfoCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
  },
  tipsCard: {
    backgroundColor: '#e8f5e8',
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  description: {
    fontSize: 16,
    marginBottom: 15,
    lineHeight: 22,
    color: '#666',
  },
  furnitureListTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 10,
    color: '#333',
  },
  furnitureDetail: {
    marginBottom: 10,
    paddingLeft: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
    paddingLeft: 15,
  },
  furnitureItemText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  furniturePosition: {
    fontSize: 13,
    color: '#666',
  },
  roomSpecs: {
    gap: 8,
  },
  specItem: {
    fontSize: 15,
    color: '#555',
  },
  specValue: {
    fontWeight: '600',
    color: '#007AFF',
  },
  tip: {
    fontSize: 14,
    color: '#2d5016',
    marginBottom: 8,
    lineHeight: 20,
  },
});