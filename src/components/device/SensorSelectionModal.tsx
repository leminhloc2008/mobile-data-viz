import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';
import { SensorType } from '../../types/sensor.types';
import { AVAILABLE_SENSORS } from '../../constants/sensors';

interface SensorSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectSensor: (sensor: SensorType) => void;
  selectedSensor?: SensorType | null;
}

const SensorSelectionModal: React.FC<SensorSelectionModalProps> = ({
  visible,
  onClose,
  onSelectSensor,
  selectedSensor,
}) => {
  const handleSelectSensor = (sensor: SensorType) => {
    onSelectSensor(sensor);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Chọn loại cảm biến</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Sensor List */}
        <ScrollView style={styles.sensorList}>
          {AVAILABLE_SENSORS.map((sensor) => (
            <TouchableOpacity
              key={sensor.id}
              style={[
                styles.sensorOption,
                selectedSensor?.id === sensor.id && styles.selectedSensorOption,
              ]}
              onPress={() => handleSelectSensor(sensor)}
            >
              <View style={styles.sensorInfo}>
                <Text style={[
                  styles.sensorName,
                  selectedSensor?.id === sensor.id && styles.selectedSensorText,
                ]}>
                  {sensor.name}
                </Text>
                <Text style={[
                  styles.sensorUnit,
                  selectedSensor?.id === sensor.id && styles.selectedSensorText,
                ]}>
                  Đơn vị: {sensor.unit}
                </Text>
              </View>
              {selectedSensor?.id === sensor.id && (
                <Ionicons 
                  name="checkmark-circle" 
                  size={24} 
                  color={COLORS.primary} 
                />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[globalStyles.button, styles.closeFooterButton]}
            onPress={onClose}
          >
            <Text style={globalStyles.buttonText}>Đóng</Text>
          </TouchableOpacity>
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
  sensorList: {
    flex: 1,
    padding: 16,
  },
  sensorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedSensorOption: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  sensorInfo: {
    flex: 1,
  },
  sensorName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  sensorUnit: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  selectedSensorText: {
    color: COLORS.primary,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  closeFooterButton: {
    backgroundColor: COLORS.textSecondary,
  },
});

export default SensorSelectionModal;