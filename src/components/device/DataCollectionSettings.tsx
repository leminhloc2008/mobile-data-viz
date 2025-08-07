import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';
import { DataCollectionSettings as DataCollectionSettingsType } from '../../types/sensor.types';

interface DataCollectionSettingsProps {
  settings: DataCollectionSettingsType;
  onUpdateSettings: (settings: Partial<DataCollectionSettingsType>) => void;
}

const DataCollectionSettings: React.FC<DataCollectionSettingsProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [recordingTimeText, setRecordingTimeText] = React.useState(
    settings.recordingTime.toString()
  );

  const handleRecordingTimeChange = (text: string) => {
    setRecordingTimeText(text);
    
    // Validate and update the actual value
    const numericValue = parseInt(text, 10);
    if (!isNaN(numericValue) && numericValue > 0) {
      onUpdateSettings({ recordingTime: numericValue });
    }
  };

  const handleBlur = () => {
    // Ensure we have a valid value on blur
    const numericValue = parseInt(recordingTimeText, 10);
    if (isNaN(numericValue) || numericValue <= 0) {
      setRecordingTimeText(settings.recordingTime.toString());
    }
  };

  return (
    <View style={styles.container}>
      <Text style={globalStyles.title}>Thu thập dữ liệu</Text>
      
      <View style={styles.settingRow}>
        <Text style={globalStyles.text}>Thời gian ghi:</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={recordingTimeText}
            onChangeText={handleRecordingTimeChange}
            onBlur={handleBlur}
            keyboardType="numeric"
            placeholder="60"
            placeholderTextColor={COLORS.textSecondary}
          />
          <Text style={styles.unitText}>giây</Text>
        </View>
      </View>
      
      {/* Validation Message */}
      {(parseInt(recordingTimeText, 10) <= 0 || isNaN(parseInt(recordingTimeText, 10))) && recordingTimeText !== '' && (
        <Text style={styles.errorText}>
          Thời gian ghi phải là số nguyên dương
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Container styling handled by parent card
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  input: {
    fontSize: 16,
    color: COLORS.text,
    minWidth: 60,
    textAlign: 'center',
  },
  unitText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 8,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.danger,
    marginTop: 8,
    textAlign: 'right',
  },
});

export default DataCollectionSettings;