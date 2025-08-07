// src/components/device/SensorConnectionModal.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Device } from 'react-native-ble-plx';
import { COLORS } from '../../constants/colors';
import { useBLEContext } from '../../contexts/BLEContext';

interface SensorConnectionModalProps {
  visible: boolean;
  onClose: () => void;
  onConnected: () => void;
}

const SensorConnectionModal: React.FC<SensorConnectionModalProps> = ({
  visible,
  onClose,
  onConnected,
}) => {
  const {
    allDevices,
    connectionStatus,
    scanForDevices,
    connectToDevice,
    stopScan,
  } = useBLEContext();

  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    if (visible) {
      startScanning();
    } else {
      stopScan();
      setIsScanning(false);
    }

    return () => {
      stopScan();
    };
  }, [visible]);

  useEffect(() => {
    if (connectionStatus === 'connected') {
      onConnected();
    }
  }, [connectionStatus, onConnected]);

  const startScanning = async () => {
    try {
      setIsScanning(true);
      await scanForDevices();
      
      // Auto-stop scanning after 10 seconds
      setTimeout(() => {
        setIsScanning(false);
        stopScan();
      }, 10000);
    } catch (error) {
      setIsScanning(false);
      Alert.alert(
        'Lỗi quét thiết bị',
        'Không thể quét thiết bị Bluetooth. Vui lòng kiểm tra quyền truy cập.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleConnectToDevice = async (device: Device) => {
    try {
      stopScan();
      setIsScanning(false);
      await connectToDevice(device);
    } catch (error) {
      Alert.alert(
        'Lỗi kết nối',
        'Không thể kết nối với thiết bị. Vui lòng thử lại.',
        [{ text: 'OK' }]
      );
    }
  };

  const renderDeviceItem = ({ item }: { item: Device }) => (
    <TouchableOpacity
      style={styles.deviceItem}
      onPress={() => handleConnectToDevice(item)}
      disabled={connectionStatus === 'connecting'}
    >
      <View style={styles.deviceInfo}>
        <Ionicons name="hardware-chip-outline" size={24} color={COLORS.primary} />
        <View style={styles.deviceDetails}>
          <Text style={styles.deviceName}>
            {item.name || item.localName || 'ESP32 Sensor'}
          </Text>
          <Text style={styles.deviceId}>ID: {item.id}</Text>
          {item.rssi && (
            <Text style={styles.deviceSignal}>
              Tín hiệu: {item.rssi} dBm
            </Text>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Kết nối cảm biến</Text>
      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
        <Ionicons name="close" size={24} color={COLORS.text} />
      </TouchableOpacity>
    </View>
  );

  const renderScanButton = () => (
    <TouchableOpacity
      style={[styles.scanButton, isScanning && styles.scanButtonDisabled]}
      onPress={startScanning}
      disabled={isScanning}
    >
      {isScanning ? (
        <ActivityIndicator size="small" color={COLORS.surface} />
      ) : (
        <Ionicons name="search" size={20} color={COLORS.surface} />
      )}
      <Text style={styles.scanButtonText}>
        {isScanning ? 'Đang quét...' : 'Quét thiết bị'}
      </Text>
    </TouchableOpacity>
  );

  const renderContent = () => {
    if (connectionStatus === 'connecting') {
      return (
        <View style={styles.connectingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.connectingText}>Đang kết nối...</Text>
        </View>
      );
    }

    if (allDevices.length === 0 && !isScanning) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="bluetooth-outline" size={48} color={COLORS.textSecondary} />
          <Text style={styles.emptyTitle}>Không tìm thấy thiết bị</Text>
          <Text style={styles.emptyDescription}>
            Đảm bảo cảm biến ESP32 đang bật và ở gần thiết bị
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={allDevices}
        renderItem={renderDeviceItem}
        keyExtractor={(item) => item.id}
        style={styles.deviceList}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {renderHeader()}
        
        <View style={styles.content}>
          <Text style={styles.subtitle}>
            Tìm kiếm các cảm biến ESP32 gần bạn
          </Text>
          
          {renderScanButton()}
          
          <View style={styles.divider} />
          
          {renderContent()}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
    textAlign: 'center',
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  scanButtonDisabled: {
    opacity: 0.6,
  },
  scanButtonText: {
    color: COLORS.surface,
    fontWeight: '600',
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 16,
  },
  deviceList: {
    flex: 1,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceDetails: {
    marginLeft: 12,
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  deviceId: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  deviceSignal: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  connectingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectingText: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 32,
  },
});

export default SensorConnectionModal;