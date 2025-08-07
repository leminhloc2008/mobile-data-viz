import { SensorType } from '../types';

export const AVAILABLE_SENSORS: SensorType[] = [
  { id: 'distance_m', name: 'Cảm biến khoảng cách (m)', unit: 'm' },
  { id: 'distance_cm', name: 'Cảm biến khoảng cách (cm)', unit: 'cm' },
  { id: 'temperature_c', name: 'Cảm biến nhiệt độ (°C)', unit: '°C' }
];

export const SAMPLING_FREQUENCIES = [100, 500, 1000, 2000, 5000]; // Hz

export const COLORS = {
  primary: '#007AFF',
  secondary: '#5856D6',
  background: '#F2F2F7',
  surface: '#FFFFFF',
  text: '#000000',
  textSecondary: '#8E8E93',
  border: '#E5E5EA',
  success: '#34C759',
  warning: '#FF9500',
  danger: '#FF3B30',
  cardShadow: 'rgba(0, 0, 0, 0.1)',
};

export const FUNCTION_TYPES = {
  GRAPH: 'graph' as const,
  VALUE: 'value' as const,
  TABLE: 'table' as const,
};

export const DEFAULT_RECORDING_TIME = 60; // seconds