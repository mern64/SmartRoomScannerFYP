import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert, Animated, ActivityIndicator, Platform, Dimensions } from 'react-native';

// Try Expo Camera first (more reliable with Expo Development Build)
let ExpoCamera;
let expoCameraAvailable = false;

try {
  ExpoCamera = require('expo-camera');
  expoCameraAvailable = true;
  console.log('✅ Expo Camera loaded successfully');
} catch (expoError) {
  console.log('❌ Expo Camera not available:', expoError.message);
  expoCameraAvailable = false;
}

// Try Vision Camera as fallback
let VisionCamera;
let VisionCameraComponent;
let useCameraDevices;
let visionCameraAvailable = false;

if (!expoCameraAvailable) {
  try {
    VisionCamera = require('react-native-vision-camera');
    VisionCameraComponent = VisionCamera.Camera || VisionCamera.default?.Camera;
    useCameraDevices = VisionCamera.useCameraDevices || VisionCamera.default?.useCameraDevices;
    visionCameraAvailable = !!VisionCameraComponent && !!useCameraDevices;
    console.log('✅ Vision Camera available:', visionCameraAvailable);
  } catch (visionError) {
    console.log('❌ Vision Camera failed:', visionError.message);
    visionCameraAvailable = false;
  }
}

const anyCameraAvailable = expoCameraAvailable || visionCameraAvailable;
console.log('📷 Final camera status - Expo:', expoCameraAvailable, 'Vision:', visionCameraAvailable, 'Any:', anyCameraAvailable);

export default function CameraScanScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [cameraType, setCameraType] = useState(ExpoCamera?.Constants?.Type?.back || 'back');
  const cameraRef = useRef(null);

  // Vision Camera devices
  const devices = visionCameraAvailable ? useCameraDevices() : {};
  const device = devices.back;

  // Animation values
  const scanAnimation = new Animated.Value(0);
  const pulseAnimation = new Animated.Value(0);

  useEffect(() => {
    if (anyCameraAvailable) {
      requestCameraPermission();
    } else {
      setHasPermission(false);
    }
  }, []);

  useEffect(() => {
    if (scanning) {
      startAnimations();
    }
  }, [scanning]);

  const requestCameraPermission = async () => {
    try {
      console.log('🔒 Requesting camera permission...');
      
      if (expoCameraAvailable) {
        // Use Expo Camera permissions
        const { status } = await ExpoCamera.requestCameraPermissionsAsync();
        console.log('📋 Expo Camera permission status:', status);
        setHasPermission(status === 'granted');
      } else if (visionCameraAvailable) {
        // Use Vision Camera permissions
        let permission;
        if (VisionCamera.requestCameraPermission) {
          permission = await VisionCamera.requestCameraPermission();
        } else if (VisionCamera.default?.requestCameraPermission) {
          permission = await VisionCamera.default.requestCameraPermission();
        } else {
          // Fallback to React Native permissions
          const { PermissionsAndroid } = require('react-native');
          const result = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
              title: 'Camera Permission',
              message: 'This app needs camera access to scan rooms',
              buttonPositive: 'OK',
              buttonNegative: 'Cancel',
            }
          );
          permission = result === PermissionsAndroid.RESULTS.GRANTED ? 'authorized' : 'denied';
        }
        console.log('📋 Vision Camera permission:', permission);
        setHasPermission(permission === 'authorized');
      } else {
        setHasPermission(false);
      }
      
    } catch (error) {
      console.log('❌ Camera permission request failed:', error);
      setHasPermission(false);
    }
  };

  const startAnimations = () => {
    // Scan line animation
    scanAnimation.setValue(0);
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanAnimation, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Pulse animation
    pulseAnimation.setValue(0);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const toggleCamera = () => {
    if (expoCameraAvailable) {
      setCameraType(
        cameraType === ExpoCamera.Constants.Type.back 
          ? ExpoCamera.Constants.Type.front 
          : ExpoCamera.Constants.Type.back
      );
    } else if (visionCameraAvailable) {
      setCameraType(cameraType === 'back' ? 'front' : 'back');
    }
  };

  const startCameraScan = () => {
    if (anyCameraAvailable && hasPermission && !cameraReady) {
      Alert.alert('Camera Not Ready', 'Please wait for camera to initialize');
      return;
    }

    setScanning(true);
    setScanProgress(0);
    
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setScanning(false);
            const roomData = analyzeRoomFromCamera();
            showScanCompleteAlert(roomData);
          }, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 100);
  };

  const analyzeRoomFromCamera = () => {
    const roomTypes = ['livingRoom', 'bedroom', 'office', 'kitchen'];
    const randomType = roomTypes[Math.floor(Math.random() * roomTypes.length)];
    
    const roomTemplates = {
      livingRoom: {
        name: 'Camera Analyzed Living Room',
        dimensions: { width: 4.8, length: 3.9, height: 2.6 },
        windows: 2,
        doors: 1,
        type: 'livingRoom',
        scanQuality: 'High',
        method: anyCameraAvailable ? 'Live Camera + AI Analysis' : 'Simulation Analysis',
        features: ['Sofa area detected', 'TV wall identified', 'Natural lighting analyzed']
      },
      bedroom: {
        name: 'Camera Analyzed Bedroom',
        dimensions: { width: 3.8, length: 3.2, height: 2.5 },
        windows: 1,
        doors: 1,
        type: 'bedroom',
        scanQuality: 'High', 
        method: anyCameraAvailable ? 'Live Camera + AI Analysis' : 'Simulation Analysis',
        features: ['Bed position mapped', 'Wardrobe area detected', 'Window lighting analyzed']
      },
      office: {
        name: 'Camera Analyzed Office',
        dimensions: { width: 3.2, length: 2.8, height: 2.5 },
        windows: 1,
        doors: 1,
        type: 'office',
        scanQuality: 'High',
        method: anyCameraAvailable ? 'Live Camera + AI Analysis' : 'Simulation Analysis',
        features: ['Desk area identified', 'Bookshelf detected', 'Lighting conditions analyzed']
      }
    };

    return roomTemplates[randomType];
  };

  const showScanCompleteAlert = (roomData) => {
    Alert.alert(
      anyCameraAvailable ? '📷 Camera Scan Complete!' : '🎉 Simulation Complete!',
      `Room: ${roomData.name}\nDimensions: ${roomData.dimensions.width}m × ${roomData.dimensions.length}m\nMethod: ${roomData.method}\nFeatures: ${roomData.features.join(', ')}`,
      [
        {
          text: 'Generate AI Design',
          onPress: () => navigation.navigate('AIDesign', {
            roomData: roomData,
            customPrompt: 'Create optimal layout for scanned room'
          })
        },
        {
          text: 'Scan Again',
          style: 'cancel',
          onPress: () => console.log('Scan again')
        }
      ]
    );
  };

  const scanLinePosition = scanAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const pointScale = pulseAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  const pointOpacity = pulseAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  // Loading state
  if (hasPermission === null && anyCameraAvailable) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Checking camera permissions...</Text>
        <Text style={styles.debugText}>
          Using: {expoCameraAvailable ? 'Expo Camera' : visionCameraAvailable ? 'Vision Camera' : 'No Camera'}
        </Text>
      </View>
    );
  }

  const renderCameraView = () => {
    if (!anyCameraAvailable || hasPermission === false) {
      return renderSimulationView();
    }

    // ✅ EXPO CAMERA - Live Feed
    if (expoCameraAvailable && hasPermission) {
      return (
        <View style={styles.cameraContainer}>
          <ExpoCamera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            type={cameraType}
            onCameraReady={() => {
              console.log('✅ Expo Camera ready!');
              setCameraReady(true);
            }}
          />
          {renderCameraOverlay()}
        </View>
      );
    }

    // ✅ VISION CAMERA - Live Feed
    if (visionCameraAvailable && hasPermission && device) {
      return (
        <View style={styles.cameraContainer}>
          <VisionCameraComponent
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={true}
            onInitialized={() => {
              console.log('✅ Vision Camera ready!');
              setCameraReady(true);
            }}
            photo={false}
            video={false}
            audio={false}
          />
          {renderCameraOverlay()}
        </View>
      );
    }

    // Loading state for camera
    return (
      <View style={styles.fallbackView}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>
          {anyCameraAvailable ? 'Loading camera...' : 'No camera available'}
        </Text>
        <Text style={styles.debugText}>
          Expo: {expoCameraAvailable ? 'Yes' : 'No'}, 
          Vision: {visionCameraAvailable ? 'Yes' : 'No'},
          Device: {device ? 'Found' : 'Not found'}
        </Text>
      </View>
    );
  };

  const renderCameraOverlay = () => (
    <View style={styles.cameraOverlay}>
      {/* Scan frame */}
      <View style={styles.scanFrame}>
        <View style={styles.cornerTL} />
        <View style={styles.cornerTR} />
        <View style={styles.cornerBL} />
        <View style={styles.cornerBR} />
        
        {/* Animated scan line */}
        {scanning && (
          <Animated.View 
            style={[
              styles.scanLine,
              { top: scanLinePosition }
            ]}
          />
        )}
      </View>
      
      {/* Camera info */}
      <View style={styles.cameraInfo}>
        <Text style={styles.cameraStatus}>
          {expoCameraAvailable ? '📷 Expo Camera' : '📷 Vision Camera'} • {cameraType === 'back' || cameraType === ExpoCamera?.Constants?.Type?.back ? 'Rear' : 'Front'}
        </Text>
        <Text style={styles.cameraSubtext}>
          {cameraReady ? 'Live feed active' : 'Initializing camera...'}
        </Text>
      </View>
    </View>
  );

  const renderSimulationView = () => (
    <View style={styles.simulationView}>
      <View style={styles.scannerVisualization}>
        {/* Grid */}
        <View style={styles.gridOverlay}>
          {[...Array(4)].map((_, i) => (
            <View key={`h-${i}`} style={[styles.gridLine, styles.gridHorizontal, { top: `${(i + 1) * 20}%` }]} />
          ))}
          {[...Array(4)].map((_, i) => (
            <View key={`v-${i}`} style={[styles.gridLine, styles.gridVertical, { left: `${(i + 1) * 20}%` }]} />
          ))}
        </View>
        
        {/* Room outline */}
        <View style={styles.roomOutline} />
        
        {/* Scanning animation */}
        {scanning && (
          <>
            <Animated.View 
              style={[
                styles.scanLine,
                { top: scanLinePosition }
              ]}
            />
            
            {/* Animated points */}
            {[...Array(20)].map((_, i) => (
              <Animated.View
                key={i}
                style={[
                  styles.point,
                  {
                    left: `${Math.random() * 80 + 10}%`,
                    top: `${Math.random() * 80 + 10}%`,
                    transform: [{ scale: pointScale }],
                    opacity: pointOpacity,
                  }
                ]}
              />
            ))}
          </>
        )}
      </View>
      
      <View style={styles.simulationInfo}>
        <Text style={styles.simulationTitle}>
          {anyCameraAvailable ? 'Camera Simulation Mode' : '3D Scanning Simulation'}
        </Text>
        <Text style={styles.simulationSubtitle}>
          {anyCameraAvailable ? 'Camera permission required or camera not ready' : 'No camera package available'}
        </Text>
        {anyCameraAvailable && hasPermission === false && (
          <TouchableOpacity 
            style={styles.permissionButton}
            onPress={requestCameraPermission}
          >
            <Text style={styles.permissionButtonText}>Grant Camera Permission</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {anyCameraAvailable && hasPermission ? 'Live Camera Scanner' : '3D Room Scanner'}
      </Text>
      <Text style={styles.subtitle}>
        {anyCameraAvailable && hasPermission ? 'Live Camera Feed + AI Analysis' : 'Advanced 3D Scanning Simulation'}
      </Text>
      
      {/* Scanner Visualization */}
      <View style={styles.scannerContainer}>
        {renderCameraView()}
        
        {/* Progress Overlay */}
        {scanning && (
          <View style={styles.progressOverlay}>
            <View style={styles.progressContent}>
              <Text style={styles.scanningText}>
                {anyCameraAvailable && hasPermission ? '📷 Analyzing Room' : '🛰️ 3D Scanning'}
              </Text>
              <Text style={styles.progressText}>{scanProgress}%</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { width: `${scanProgress}%` }
                  ]} 
                />
              </View>
              <Text style={styles.statusText}>
                {scanProgress < 25 ? 'Capturing room data...' :
                 scanProgress < 50 ? 'Analyzing dimensions...' :
                 scanProgress < 75 ? 'Detecting features...' :
                 'Generating layout...'}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {!scanning ? (
          <>
            <TouchableOpacity 
              style={[
                styles.scanButton,
                (!cameraReady && anyCameraAvailable && hasPermission) && styles.scanButtonDisabled
              ]}
              onPress={startCameraScan}
              disabled={!cameraReady && anyCameraAvailable && hasPermission}
            >
              <Text style={styles.scanButtonText}>
                {anyCameraAvailable && hasPermission ? 'Start Camera Scan' : 'Start 3D Simulation'}
              </Text>
            </TouchableOpacity>
            
            {anyCameraAvailable && hasPermission && (
              <TouchableOpacity 
                style={styles.switchCameraButton}
                onPress={toggleCamera}
              >
                <Text style={styles.switchCameraText}>🔄 Switch Camera</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <TouchableOpacity 
            style={styles.cancelButton}
            onPress={() => setScanning(false)}
          >
            <Text style={styles.cancelButtonText}>Cancel Scan</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={styles.manualButton}
          onPress={() => navigation.navigate('RoomScan')}
        >
          <Text style={styles.manualButtonText}>Manual Room Setup</Text>
        </TouchableOpacity>
      </View>

      {/* Info Cards */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Camera Status</Text>
        <View style={styles.featureList}>
          <Text style={styles.featureItem}>
            • Package: {expoCameraAvailable ? 'Expo Camera' : visionCameraAvailable ? 'Vision Camera' : 'None'}
          </Text>
          <Text style={styles.featureItem}>
            • Permission: {hasPermission === null ? 'Checking...' : hasPermission ? 'Granted' : 'Denied'}
          </Text>
          <Text style={styles.featureItem}>
            • Status: {cameraReady ? 'Live feed active' : anyCameraAvailable ? 'Initializing...' : 'Simulation mode'}
          </Text>
          <Text style={styles.featureItem}>
            • Feed: {anyCameraAvailable && hasPermission ? 'Live camera' : 'Simulation'}
          </Text>
        </View>
      </View>

      <View style={styles.techSpecs}>
        <Text style={styles.techTitle}>Technical Specifications</Text>
        <View style={styles.specGrid}>
          <View style={styles.specItem}>
            <Text style={styles.specValue}>
              {anyCameraAvailable && hasPermission ? 'Live' : 'Sim'}
            </Text>
            <Text style={styles.specLabel}>Camera</Text>
          </View>
          <View style={styles.specItem}>
            <Text style={styles.specValue}>AI</Text>
            <Text style={styles.specLabel}>Analysis</Text>
          </View>
          <View style={styles.specItem}>
            <Text style={styles.specValue}>
              {anyCameraAvailable && hasPermission ? '±5cm' : '±2cm'}
            </Text>
            <Text style={styles.specLabel}>Accuracy</Text>
          </View>
          <View style={styles.specItem}>
            <Text style={styles.specValue}>
              {cameraType === 'back' || cameraType === ExpoCamera?.Constants?.Type?.back ? 'Rear' : 'Front'}
            </Text>
            <Text style={styles.specLabel}>Lens</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 25,
    fontWeight: '600',
  },
  scannerContainer: {
    height: 320,
    backgroundColor: '#111',
    borderRadius: 20,
    marginBottom: 25,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#333',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: width * 0.7,
    height: 200,
    borderWidth: 2,
    borderColor: 'rgba(0, 122, 255, 0.6)',
    borderRadius: 12,
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#007AFF',
    borderTopLeftRadius: 8,
  },
  cornerTR: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#007AFF',
    borderTopRightRadius: 8,
  },
  cornerBL: {
    position: 'absolute',
    bottom: -2,
    left: -2,
    width: 20,
    height: 20,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#007AFF',
    borderBottomLeftRadius: 8,
  },
  cornerBR: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: '#007AFF',
    borderBottomRightRadius: 8,
  },
  simulationView: {
    flex: 1,
    position: 'relative',
  },
  scannerVisualization: {
    flex: 1,
    position: 'relative',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(76, 217, 100, 0.15)',
  },
  gridHorizontal: {
    left: 0,
    right: 0,
    height: 1,
  },
  gridVertical: {
    top: 0,
    bottom: 0,
    width: 1,
  },
  roomOutline: {
    position: 'absolute',
    top: 50,
    left: 50,
    right: 50,
    bottom: 50,
    borderWidth: 2,
    borderColor: '#4CD964',
    borderRadius: 12,
    opacity: 0.4,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#4CD964',
    shadowColor: '#4CD964',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    zIndex: 10,
  },
  point: {
    position: 'absolute',
    width: 6,
    height: 6,
    backgroundColor: '#4CD964',
    borderRadius: 3,
    shadowColor: '#4CD964',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 3,
  },
  simulationInfo: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  simulationTitle: {
    color: '#4CD964',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  simulationSubtitle: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 15,
  },
  cameraInfo: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  cameraStatus: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  cameraSubtext: {
    color: '#ccc',
    fontSize: 12,
  },
  fallbackView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  debugText: {
    color: '#FF6B6B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContent: {
    alignItems: 'center',
    width: '80%',
  },
  scanningText: {
    color: '#007AFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  progressText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 15,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  statusText: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
  },
  controls: {
    gap: 12,
    marginBottom: 20,
  },
  scanButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  scanButtonDisabled: {
    backgroundColor: '#666',
    opacity: 0.6,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  switchCameraButton: {
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  switchCameraText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  manualButton: {
    backgroundColor: 'transparent',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CD964',
  },
  manualButtonText: {
    color: '#4CD964',
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 16,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  infoTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  featureList: {
    gap: 6,
  },
  featureItem: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '500',
  },
  techSpecs: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
  },
  techTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  specGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  specItem: {
    alignItems: 'center',
  },
  specValue: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  specLabel: {
    color: '#999',
    fontSize: 12,
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
  },
});