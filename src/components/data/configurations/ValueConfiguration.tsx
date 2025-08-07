// src/components/data/configurations/ValueConfiguration.tsx - FIXED "Thêm khối khác" button
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../../styles/globalStyles';
import { COLORS } from '../../../constants/colors';
import { ValueConfiguration as ValueConfigType } from '../../../types/functionBlock.types';
import { useData } from '../../../contexts/DataContext';
import Dropdown from '../../common/Dropdown';

interface ValueConfigurationProps {
  visible: boolean;
  onClose: () => void;
  onCreateValue: (config: ValueConfigType) => void;
}

const ValueConfiguration: React.FC<ValueConfigurationProps> = ({
  visible,
  onClose,
  onCreateValue,
}) => {
  const { portConfigurations } = useData();
  const [symbol, setSymbol] = useState('');
  const [selectedPort, setSelectedPort] = useState<number | null>(null);

  const configuredPorts = portConfigurations.filter(port => port.sensorType !== null);

  const portOptions = configuredPorts.map(port => ({
    label: `Cổng ${port.portNumber} - ${port.sensorType?.name || 'Unknown'}`,
    value: port.portNumber,
  }));

  const validateForm = (): boolean => {
    if (!symbol.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập ký hiệu đại lượng');
      return false;
    }

    if (selectedPort === null) {
      Alert.alert('Lỗi', 'Vui lòng chọn cổng dữ liệu');
      return false;
    }

    return true;
  };

  const handleCreateValue = () => {
    if (!validateForm()) {
      return;
    }

    const config: ValueConfigType = {
      symbol: symbol.trim(),
      portSource: selectedPort!,
    };

    onCreateValue(config);
    
    // Reset form và đóng modal
    setSymbol('');
    setSelectedPort(null);
    onClose();

    Alert.alert(
      'Tạo thành công',
      'Khối giá trị đã được tạo thành công!',
      [{ text: 'OK' }]
    );
  };

  // FIXED: "Thêm khối khác" button functionality
  const handleAddAnother = () => {
    if (!validateForm()) {
      return;
    }

    const config: ValueConfigType = {
      symbol: symbol.trim(),
      portSource: selectedPort!,
    };

    onCreateValue(config);
    
    // Reset form nhưng KHÔNG đóng modal để có thể tạo khối khác
    setSymbol('');
    setSelectedPort(null);

    Alert.alert(
      'Tạo thành công',
      'Khối giá trị đã được tạo. Bạn có thể tạo thêm khối khác.',
      [{ text: 'OK' }]
    );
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
          <Text style={styles.title}>Cấu hình khối giá trị</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Configuration Form */}
        <View style={styles.formContainer}>
          {/* Symbol Input */}
          <View style={styles.inputGroup}>
            <Text style={globalStyles.text}>Nhập kí hiệu đại lượng:</Text>
            <TextInput
              style={styles.textInput}
              value={symbol}
              onChangeText={setSymbol}
              placeholder="Ví dụ: d, T, v..."
              placeholderTextColor={COLORS.textSecondary}
              maxLength={5}
            />
            <Text style={styles.helperText}>Tối đa 5 ký tự</Text>
          </View>

          {/* Port Selection */}
          <View style={styles.inputGroup}>
            <Dropdown
              label="Cổng"
              value={selectedPort}
              options={portOptions}
              onSelect={(value) => setSelectedPort(Number(value))}
              placeholder="Chọn cổng dữ liệu"
            />
          </View>

          {/* Information Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
            <Text style={styles.infoText}>
              Khối giá trị sẽ hiển thị định dạng: "symbol = value unit" và cập nhật thời gian thực.
            </Text>
          </View>

          {configuredPorts.length === 0 && (
            <View style={styles.warningContainer}>
              <Ionicons name="warning-outline" size={20} color={COLORS.warning} />
              <Text style={styles.warningText}>
                Chưa có cổng nào được cấu hình. Vui lòng cấu hình cảm biến trước.
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.addAnotherButton]}
            onPress={handleAddAnother}
            disabled={configuredPorts.length === 0}
          >
            <Ionicons name="add-circle-outline" size={20} color={COLORS.secondary} />
            <Text style={[styles.buttonText, { color: COLORS.secondary }]}>
              Thêm khối khác
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.createButton]}
            onPress={handleCreateValue}
            disabled={configuredPorts.length === 0}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.surface} />
            <Text style={[styles.buttonText, { color: COLORS.surface }]}>
              Tạo giá trị
            </Text>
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
  formContainer: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    marginTop: 8,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.primary,
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning + '20',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  warningText: {
    fontSize: 14,
    color: COLORS.warning,
    marginLeft: 8,
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  addAnotherButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.secondary,
  },
  createButton: {
    backgroundColor: COLORS.primary,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ValueConfiguration;