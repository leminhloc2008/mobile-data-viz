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
import { TableConfiguration as TableConfigType } from '../../../types/functionBlock.types';
import { useData } from '../../../contexts/DataContext';
import Dropdown from '../../common/Dropdown';

interface TableConfigurationProps {
  visible: boolean;
  onClose: () => void;
  onCreateTable: (config: TableConfigType) => void;
}

const TableConfiguration: React.FC<TableConfigurationProps> = ({
  visible,
  onClose,
  onCreateTable,
}) => {
  const { portConfigurations } = useData();
  const [tableName, setTableName] = useState('');
  const [selectedPort, setSelectedPort] = useState<number | null>(null);

  const configuredPorts = portConfigurations.filter(port => port.sensorType !== null);

  const portOptions = configuredPorts.map(port => ({
    label: `Cổng ${port.portNumber} - ${port.sensorType?.name || 'Unknown'}`,
    value: port.portNumber,
  }));

  const handleCreateTable = () => {
    if (!tableName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên bảng');
      return;
    }

    if (selectedPort === null) {
      Alert.alert('Lỗi', 'Vui lòng chọn cổng dữ liệu');
      return;
    }

    const config: TableConfigType = {
      tableName: tableName.trim(),
      portSource: selectedPort,
    };

    onCreateTable(config);
    
    // Reset form
    setTableName('');
    setSelectedPort(null);
    onClose();

    Alert.alert(
      'Tạo thành công',
      'Bảng số liệu đã được tạo thành công!',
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
          <Text style={styles.title}>Cấu hình bảng số liệu</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Configuration Form */}
        <View style={styles.formContainer}>
          {/* Table Name Input */}
          <View style={styles.inputGroup}>
            <Text style={globalStyles.text}>Nhập tên bảng:</Text>
            <TextInput
              style={styles.textInput}
              value={tableName}
              onChangeText={setTableName}
              placeholder="Ví dụ: Bảng số liệu cảm biến"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          {/* Port Selection */}
          <View style={styles.inputGroup}>
            <Dropdown
              label="Cổng"
              value={selectedPort}
              options={portOptions}
              onSelect={(value) => setSelectedPort(Number(value))}
              placeholder="Chọn cổng dữ liệu chính"
            />
          </View>

          {/* Information Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
            <Text style={styles.infoText}>
              Bảng sẽ hiển thị dữ liệu từ cổng được chọn. Bạn có thể thêm cột và tính toán sau khi tạo bảng.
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
            style={[styles.actionButton, styles.createButton]}
            onPress={handleCreateTable}
            disabled={configuredPorts.length === 0}
          >
            <Text style={[styles.buttonText, { color: COLORS.surface }]}>
              Tạo bảng số liệu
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
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  createButton: {
    backgroundColor: COLORS.primary,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TableConfiguration;