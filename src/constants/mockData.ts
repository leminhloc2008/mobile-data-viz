import { SensorData } from '../types';

// Generate realistic sensor data streams for testing
const generateSensorData = (port: number, sensorType: string, unit: string, baseValue: number, variance: number, count: number = 50): SensorData[] => {
  const data: SensorData[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const timestamp = new Date(now.getTime() - (count - i) * 1000).toISOString();
    const randomVariance = (Math.random() - 0.5) * variance;
    const value = baseValue + randomVariance + Math.sin(i * 0.1) * (variance * 0.5);
    
    data.push({
      port,
      timestamp,
      sensorType,
      value: Math.max(0, value), // Ensure non-negative values
      unit,
      samplingRate: port === 1 ? 1000 : port === 2 ? 500 : 2000
    });
  }
  
  return data;
};

export const MOCK_SENSOR_DATA: SensorData[] = [
  // Port 1: Distance sensor (cm) - simulating object detection
  ...generateSensorData(1, "distance", "cm", 25.5, 10, 60),
  
  // Port 2: Distance sensor (m) - simulating range measurement
  ...generateSensorData(2, "distance", "m", 1.2, 0.5, 45),
  
  // Port 3: Temperature sensor (°C) - simulating environmental monitoring
  ...generateSensorData(3, "temperature", "°C", 23.8, 3, 40)
];

// Export individual port data for easier testing
export const getPortData = (port: number): SensorData[] => {
  return MOCK_SENSOR_DATA.filter(data => data.port === port);
};

// Export latest values for quick testing
export const getLatestValues = () => {
  return {
    port1: MOCK_SENSOR_DATA.filter(d => d.port === 1).slice(-1)[0]?.value || 0,
    port2: MOCK_SENSOR_DATA.filter(d => d.port === 2).slice(-1)[0]?.value || 0,
    port3: MOCK_SENSOR_DATA.filter(d => d.port === 3).slice(-1)[0]?.value || 0,
  };
};

// Simulate real-time data updates (for future use)
export const generateRealTimeUpdate = (port: number): SensorData | null => {
  const existingData = MOCK_SENSOR_DATA.filter(d => d.port === port);
  if (existingData.length === 0) return null;
  
  const latest = existingData[existingData.length - 1];
  const variance = port === 1 ? 2 : port === 2 ? 0.1 : 1;
  const newValue = latest.value + (Math.random() - 0.5) * variance;
  
  return {
    port,
    timestamp: new Date().toISOString(),
    sensorType: latest.sensorType,
    value: Math.max(0, newValue),
    unit: latest.unit,
    samplingRate: latest.samplingRate
  };
};