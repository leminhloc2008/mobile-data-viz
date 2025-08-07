// src/screens/DeviceScreen.tsx - Updated with BLE integration
import React from 'react';
import { View, Text, ScrollView, Switch, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../styles/globalStyles';
import { COLORS } from '../constants/colors';
import { useData } from '../contexts/DataContext';
import { useBLEContext } from '../contexts/BLEContext';
import {
  PortConfiguration,
  DataCollectionSettings,
  QuickFunctionButtons,
} from '../components/device';
import BLEConnectionManager from '../components/device/BLEConnectionManager';

const DeviceScreen: React.FC = () => {
  const navigation = useNavigation();
  const {
    portConfigurations,
    dataCollectionSettings,
    updatePortConfiguration,
    updateDataCollectionSettings,
    isUsingBLE,
    toggleBLEMode,
  } = useData();

  const { connectedDevice, connectionStatus } = useBLEContext();

  const handleNavigateToData = () => {
    navigation.navigate('Data' as never);
  };

  const handleSensorConnected = (portNumber: number) => {
    // Automatically configure the port when a BLE sensor is connected
    const bleConfig = {
      sensorType: {
        id: 'distance_cm_ble',
        name: 'Cảm biến khoảng cách BLE (cm)',
        unit: 'cm'
      }
    };
    updatePortConfiguration(portNumber as 1 | 2 | 3, bleConfig);
  };

  const renderBLEToggle = () => (
    <View style={globalStyles.card}>
      <View style={styles.toggleSection}>
        <View style={styles.toggleInfo}>
          <Ionicons 
            name="bluetooth" 
            size={24} 
            color={isUsingBLE ? COLORS.primary : COLORS.textSecondary} 
          />
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>Chế độ Bluetooth</Text>
            <Text style={styles.toggleDescription}>
              {isUsingBLE 
                ? 'Sử dụng cảm biến BLE thay vì dữ liệu mẫu'
                : 'Sử dụng dữ liệu mẫu để thử nghiệm'
              }
            </Text>
          </View>
        </View>
        <Switch
          value={isUsingBLE}
          onValueChange={toggleBLEMode}
          trackColor={{ false: COLORS.border, true: COLORS.primary + '50' }}
          thumbColor={isUsingBLE ? COLORS.primary : COLORS.textSecondary}
        />
      </View>

      {/* Connection Status */}
      {isUsingBLE && (
        <View style={styles.connectionStatus}>
          <View style={styles.statusIndicator}>
            <View style={[
              styles.statusDot,
              { 
                backgroundColor: connectedDevice 
                  ? COLORS.success 
                  : COLORS.textSecondary 
              }
            ]} />
            <Text style={styles.statusText}>
              {connectedDevice 
                ? `Đã kết nối: ${connectedDevice.name || 'ESP32 Sensor'}`
                : 'Chưa kết nối thiết bị'
              }
            </Text>
          </View>
          {connectionStatus === 'connecting' && (
            <Text style={styles.connectingText}>Đang kết nối...</Text>
          )}
        </View>
      )}
    </View>
  );

  const renderPortConfigurations = () => {
    if (isUsingBLE) {
      return (
        <View style={globalStyles.card}>
          <Text style={globalStyles.title}>Kết nối cảm biến BLE</Text>
          <Text style={styles.bleDescription}>
            Kết nối cảm biến ESP32 qua Bluetooth để nhận dữ liệu thời gian thực
          </Text>
          
          {[1, 2, 3].map((portNumber) => (
            <BLEConnectionManager
              key={portNumber}
              portNumber={portNumber as 1 | 2 | 3}
              onSensorConnected={handleSensorConnected}
            />
          ))}
        </View>
      );
    }

    return (
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>Cấu hình cổng (Dữ liệu mẫu)</Text>
        <Text style={styles.mockDescription}>
          Sử dụng dữ liệu mẫu để thử nghiệm các chức năng của ứng dụng
        </Text>
        
        {portConfigurations.map((portConfig) => (
          <PortConfiguration
            key={portConfig.portNumber}
            portConfig={portConfig}
            onUpdateConfig={(updates) => 
              updatePortConfiguration(portConfig.portNumber, updates)
            }
          />
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={globalStyles.screen}>
      {/* BLE Mode Toggle */}
      {renderBLEToggle()}

      {/* Port Configurations */}
      {renderPortConfigurations()}

      {/* Data Collection Settings */}
      <View style={globalStyles.card}>
        <DataCollectionSettings
          settings={dataCollectionSettings}
          onUpdateSettings={updateDataCollectionSettings}
        />
      </View>

      {/* Quick Function Access */}
      <View style={globalStyles.card}>
        <QuickFunctionButtons onNavigateToData={handleNavigateToData} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  toggleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  toggleText: {
    marginLeft: 12,
    flex: 1,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  toggleDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  connectionStatus: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
  },
  connectingText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  bleDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  mockDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
});

export default DeviceScreen;