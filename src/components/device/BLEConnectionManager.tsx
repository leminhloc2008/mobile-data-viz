// src/components/device/BLEConnectionManager.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useBLEContext } from '../../contexts/BLEContext';
import SensorConnectionModal from './SensorConnectionModal';

interface BLEConnectionManagerProps {
  portNumber: 1 | 2 | 3;
  onSensorConnected?: (portNumber: number) => void;
}

const BLEConnectionManager: React.FC<BLEConnectionManagerProps> = ({
  portNumber,
  onSensorConnected,
}) => {
  const {
    connectedDevice,
    connectionStatus,
    isReceivingData,
    latestSensorData,
    assignedPort,
    setAssignedPort,
    disconnectDevice,
  } = useBLEContext();

  const [showConnectionModal, setShowConnectionModal] = useState(false);

  const isThisPortConnected = connectedDevice && assignedPort === portNumber;

  const handleConnect = () => {
    if (connectedDevice && assignedPort !== portNumber) {
      Alert.alert(
        'Thiết bị đã kết nối',
        `Thiết bị đang được gán cho cổng ${assignedPort}. Bạn có muốn chuyển sang cổng ${portNumber}?`,
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'Chuyển',
            onPress: () => {
              setAssignedPort(portNumber);
              onSensorConnected?.(portNumber);
            },
          },
        ]
      );
    } else {
      setAssignedPort(portNumber);
      setShowConnectionModal(true);
    }
  };

  const handleDisconnect = async () => {
    Alert.alert(
      'Ngắt kết nối',
      'Bạn có chắc chắn muốn ngắt kết nối với cảm biến?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Ngắt kết nối',
          style: 'destructive',
          onPress: async () => {
            await disconnectDevice();
          },
        },
      ]
    );
  };

  const renderConnectionStatus = () => {
    if (!isThisPortConnected) {
      return (
        <TouchableOpacity style={styles.connectButton} onPress={handleConnect}>
          <Ionicons name="bluetooth-outline" size={20} color={COLORS.primary} />
          <Text style={styles.connectButtonText}>Kết nối cảm biến</Text>
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.connectedContainer}>
        <View style={styles.statusRow}>
          <View style={styles.deviceInfo}>
            <Ionicons 
              name="bluetooth" 
              size={16} 
              color={isReceivingData ? COLORS.success : COLORS.warning} 
            />
            <Text style={styles.deviceName}>
              {connectedDevice?.name || connectedDevice?.localName || 'ESP32 Sensor'}
            </Text>
            {connectionStatus === 'connecting' && (
              <ActivityIndicator size="small" color={COLORS.primary} />
            )}
          </View>
          <TouchableOpacity 
            style={styles.disconnectButton} 
            onPress={handleDisconnect}
          >
            <Ionicons name="close-circle" size={20} color={COLORS.danger} />
          </TouchableOpacity>
        </View>

        {/* Data Status */}
        <View style={styles.dataStatus}>
          <View style={[
            styles.dataIndicator,
            { backgroundColor: isReceivingData ? COLORS.success : COLORS.textSecondary }
          ]} />
          <Text style={styles.dataStatusText}>
            {isReceivingData ? 'Đang nhận dữ liệu' : 'Không có dữ liệu'}
          </Text>
          {latestSensorData && (
            <Text style={styles.latestValue}>
              {latestSensorData.value.toFixed(2)} {latestSensorData.unit}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.portLabel}>Cảm biến BLE - Cổng {portNumber}</Text>
      {renderConnectionStatus()}
      
      <SensorConnectionModal
        visible={showConnectionModal}
        onClose={() => setShowConnectionModal(false)}
        onConnected={() => {
          setShowConnectionModal(false);
          onSensorConnected?.(portNumber);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  portLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '15',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  connectButtonText: {
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  connectedContainer: {
    // Connected state container
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginLeft: 6,
    flex: 1,
  },
  disconnectButton: {
    padding: 4,
  },
  dataStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 6,
    padding: 8,
  },
  dataIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  dataStatusText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
  },
  latestValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    fontFamily: 'monospace',
  },
});

export default BLEConnectionManager;