export interface SensorType {
  id: string;
  name: string;
  unit: string;
}

export interface PortConfiguration {
  portNumber: 1 | 2 | 3;
  sensorType: SensorType | null;
  samplingFrequency: number;
}

export interface SensorData {
  port: number;
  timestamp: string;
  sensorType: string;
  value: number;
  unit: string;
  samplingRate: number;
}

export interface DataCollectionSettings {
  recordingTime: number; // in seconds
}