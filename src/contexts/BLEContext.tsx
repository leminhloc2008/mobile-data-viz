// src/contexts/BLEContext.tsx
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { Device } from 'react-native-ble-plx';
import { SensorData } from '../types/sensor.types';
import useBLE from '../hooks/useBLE';

interface BLEContextType {
  // BLE Connection State
  allDevices: Device[];
  connectedDevice: Device | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected';
  
  // Data State
  isReceivingData: boolean;
  latestSensorData: SensorData | null;
  
  // Connection Methods
  requestPermissions: () => Promise<boolean>;
  scanForDevices: () => Promise<void>;
  connectToDevice: (device: Device) => Promise<void>;
  disconnectDevice: () => Promise<void>;
  stopScan: () => void;
  
  // Port Assignment
  assignedPort: number;
  setAssignedPort: (port: number) => void;
}

const BLEContext = createContext<BLEContextType | undefined>(undefined);

export const BLEProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const {
    allDevices,
    connectedDevice,
    connectionStatus,
    latestSensorData,
    requestPermissions,
    scanForPeripherals,
    connectToDevice: bleConnectToDevice,
    disconnectDevice: bleDisconnectDevice,
    stopScan,
  } = useBLE();

  const [isReceivingData, setIsReceivingData] = useState(false);
  const [assignedPort, setAssignedPort] = useState<number>(1); // Default to port 1

  // Monitor data reception
  useEffect(() => {
    if (latestSensorData) {
      setIsReceivingData(true);
      
      // Reset the receiving flag after a timeout if no new data comes
      const timeout = setTimeout(() => {
        setIsReceivingData(false);
      }, 3000); // 3 seconds timeout
      
      return () => clearTimeout(timeout);
    }
  }, [latestSensorData]);

  const scanForDevices = useCallback(async () => {
    const isPermissionsEnabled = await requestPermissions();
    if (isPermissionsEnabled) {
      scanForPeripherals();
    } else {
      throw new Error('Bluetooth permissions not granted');
    }
  }, [requestPermissions, scanForPeripherals]);

  const connectToDevice = useCallback(async (device: Device) => {
    await bleConnectToDevice(device);
  }, [bleConnectToDevice]);

  const disconnectDevice = useCallback(async () => {
    await bleDisconnectDevice();
    setIsReceivingData(false);
  }, [bleDisconnectDevice]);

  return (
    <BLEContext.Provider value={{
      // BLE Connection State
      allDevices,
      connectedDevice,
      connectionStatus,
      
      // Data State
      isReceivingData,
      latestSensorData,
      
      // Connection Methods
      requestPermissions,
      scanForDevices,
      connectToDevice,
      disconnectDevice,
      stopScan,
      
      // Port Assignment
      assignedPort,
      setAssignedPort,
    }}>
      {children}
    </BLEContext.Provider>
  );
};

export const useBLEContext = () => {
  const context = useContext(BLEContext);
  if (context === undefined) {
    throw new Error('useBLEContext must be used within a BLEProvider');
  }
  return context;
};