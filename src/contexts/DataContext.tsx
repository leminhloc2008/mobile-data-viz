// src/contexts/DataContext.tsx - Updated with BLE integration
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { PortConfiguration, SensorData, DataCollectionSettings } from '../types/sensor.types';
import { MOCK_SENSOR_DATA } from '../constants/mockData';
import { useBLEContext } from './BLEContext';

interface DataContextType {
  portConfigurations: PortConfiguration[];
  sensorData: SensorData[];
  dataCollectionSettings: DataCollectionSettings;
  updatePortConfiguration: (portNumber: 1 | 2 | 3, config: Partial<PortConfiguration>) => void;
  updateDataCollectionSettings: (settings: Partial<DataCollectionSettings>) => void;
  getSensorDataByPort: (port: number) => SensorData[];
  // BLE specific methods
  isUsingBLE: boolean;
  toggleBLEMode: () => void;
  clearPortData: (port: number) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [portConfigurations, setPortConfigurations] = useState<PortConfiguration[]>([
    { portNumber: 1, sensorType: null, samplingFrequency: 1000 },
    { portNumber: 2, sensorType: null, samplingFrequency: 1000 },
    { portNumber: 3, sensorType: null, samplingFrequency: 1000 },
  ]);

  const [sensorData, setSensorData] = useState<SensorData[]>(MOCK_SENSOR_DATA);
  const [isUsingBLE, setIsUsingBLE] = useState(false);
  
  const [dataCollectionSettings, setDataCollectionSettings] = useState<DataCollectionSettings>({
    recordingTime: 60 // default 60 seconds
  });

  // BLE integration
  const { latestSensorData, connectedDevice, assignedPort } = useBLEContext();

  // Handle incoming BLE data
  useEffect(() => {
    if (latestSensorData && connectedDevice && isUsingBLE) {
      // Create new sensor data with the assigned port
      const bleData: SensorData = {
        ...latestSensorData,
        port: assignedPort,
      };

      setSensorData(prevData => {
        // Remove old data beyond recording time limit
        const cutoffTime = new Date(Date.now() - dataCollectionSettings.recordingTime * 1000);
        const filteredData = prevData.filter(data => 
          new Date(data.timestamp) > cutoffTime || data.port !== assignedPort
        );

        // Add new BLE data
        return [...filteredData, bleData];
      });

      // Auto-configure the port if not already configured
      const portConfig = portConfigurations.find(p => p.portNumber === assignedPort);
      if (portConfig && !portConfig.sensorType) {
        updatePortConfiguration(assignedPort as 1 | 2 | 3, {
          sensorType: {
            id: 'distance_cm',
            name: 'Cảm biến khoảng cách BLE (cm)',
            unit: 'cm'
          }
        });
      }
    }
  }, [latestSensorData, connectedDevice, assignedPort, isUsingBLE, dataCollectionSettings.recordingTime]);

  const updatePortConfiguration = (portNumber: 1 | 2 | 3, config: Partial<PortConfiguration>) => {
    setPortConfigurations((prev: PortConfiguration[]) => 
      prev.map((port: PortConfiguration) => 
        port.portNumber === portNumber 
          ? { ...port, ...config }
          : port
      )
    );
  };

  const updateDataCollectionSettings = (settings: Partial<DataCollectionSettings>) => {
    setDataCollectionSettings((prev: DataCollectionSettings) => ({ ...prev, ...settings }));
  };

  const getSensorDataByPort = (port: number): SensorData[] => {
    return sensorData.filter(data => data.port === port);
  };

  const toggleBLEMode = () => {
    setIsUsingBLE(prev => !prev);
    
    // If switching to BLE mode, clear mock data
    if (!isUsingBLE) {
      setSensorData([]);
    } else {
      // If switching back to mock mode, restore mock data
      setSensorData(MOCK_SENSOR_DATA);
    }
  };

  const clearPortData = (port: number) => {
    setSensorData(prevData => prevData.filter(data => data.port !== port));
  };

  return (
    <DataContext.Provider value={{
      portConfigurations,
      sensorData,
      dataCollectionSettings,
      updatePortConfiguration,
      updateDataCollectionSettings,
      getSensorDataByPort,
      isUsingBLE,
      toggleBLEMode,
      clearPortData,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};