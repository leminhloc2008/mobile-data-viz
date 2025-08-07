import { SensorType } from '../types';

export const AVAILABLE_SENSORS: SensorType[] = [
  {
    id: 'distance_m',
    name: 'Cảm biến khoảng cách (m)',
    unit: 'm'
  },
  {
    id: 'distance_cm',
    name: 'Cảm biến khoảng cách (cm)',
    unit: 'cm'
  },
  {
    id: 'temperature_c',
    name: 'Cảm biến nhiệt độ (°C)',
    unit: '°C'
  }
];

export const SAMPLING_FREQUENCIES = [100, 500, 1000, 2000, 5000]; // Hz