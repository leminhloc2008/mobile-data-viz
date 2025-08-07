// src/components/device/PortConfiguration.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';
import { SensorType, PortConfiguration as PortConfigType } from '../../types/sensor.types';
import { SAMPLING_FREQUENCIES } from '../../constants/sensors';
import Dropdown from '../common/Dropdown';
import SensorSelectionModal from './SensorSelectionModal';

interface PortConfigurationProps {
  portConfig: PortConfigType;
  onUpdateConfig: (config: Partial<PortConfigType>) => void;
}

const PortConfiguration: React.FC<PortConfigurationProps> = ({
  portConfig,
  onUpdateConfig,
}) => {
  const [showSensorModal, setShowSensorModal] = React.useState(false);

  const handleSensorSelect = (sensor: SensorType) => {
    onUpdateConfig({ sensorType: sensor });
  };

  const handleFrequencySelect = (frequency: string | number) => {
    onUpdateConfig({ samplingFrequency: Number(frequency) });
  };

  const frequencyOptions = SAMPLING_FREQUENCIES.map(freq => ({
    label: `${freq} Hz`,
    value: freq,
  }));

  return (
    <View style={styles.container}>
      <Text style={globalStyles.subtitle}>Cổng {portConfig.portNumber}</Text>
      
      {/* Sensor Type Selection */}
      <View style={styles.configRow}>
        <Text style={globalStyles.text}>Cảm biến:</Text>
        <TouchableOpacity
          style={styles.sensorButton}
          onPress={() => setShowSensorModal(true)}
        >
          <Text style={[
            globalStyles.text,
            portConfig.sensorType ? styles.selectedText : styles.placeholderText
          ]}>
            {portConfig.sensorType ? portConfig.sensorType.name : 'Chọn cảm biến'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sampling Frequency Selection with Custom Option */}
      <View style={styles.frequencyContainer}>
        <Dropdown
          label="Tần số"
          value={portConfig.samplingFrequency}
          options={frequencyOptions}
          onSelect={handleFrequencySelect}
          placeholder="Chọn tần số"
          allowCustom={true}
          customLabel="Tạo tần số mới"
        />
      </View>

      {/* Sensor Selection Modal */}
      <SensorSelectionModal
        visible={showSensorModal}
        onClose={() => setShowSensorModal(false)}
        onSelectSensor={handleSensorSelect}
        selectedSensor={portConfig.sensorType}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  configRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sensorButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minWidth: 180,
    alignItems: 'center',
  },
  selectedText: {
    color: COLORS.text,
    fontWeight: '500',
  },
  placeholderText: {
    color: COLORS.textSecondary,
  },
  frequencyContainer: {
    marginTop: 8,
  },
});

export default PortConfiguration;