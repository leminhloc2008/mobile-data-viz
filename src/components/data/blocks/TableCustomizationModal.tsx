// src/components/data/blocks/TableCustomizationModal.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { FunctionBlock } from '../../../types/functionBlock.types';

interface TableCustomizationModalProps {
  visible: boolean;
  onClose: () => void;
  block: FunctionBlock;
  onSave: (updates: Partial<FunctionBlock>) => void;
}

const TableCustomizationModal: React.FC<TableCustomizationModalProps> = ({
  visible,
  onClose,
  block,
  onSave,
}) => {
  // Form state
  const [tableName, setTableName] = useState('');
  const [showRowNumbers, setShowRowNumbers] = useState(true);
  const [maxRowsPreview, setMaxRowsPreview] = useState('3');
  const [borderStyle, setBorderStyle] = useState('full');
  const [headerStyle, setHeaderStyle] = useState('colored');
  const [selectedTheme, setSelectedTheme] = useState(COLORS.success);

  // Theme options
  const themeOptions = [
    { name: 'Xanh lá', value: COLORS.success },
    { name: 'Xanh dương', value: COLORS.primary },
    { name: 'Tím', value: COLORS.secondary },
    { name: 'Cam', value: COLORS.warning },
    { name: 'Đỏ', value: COLORS.danger },
    { name: 'Xám', value: COLORS.textSecondary },
  ];

  // Border style options
  const borderOptions = [
    { id: 'full', name: 'Đường viền đầy đủ' },
    { id: 'minimal', name: 'Viền tối giản' },
    { id: 'none', name: 'Không viền' },
  ];

  // Header style options
  const headerOptions = [
    { id: 'colored', name: 'Màu nền' },
    { id: 'bold', name: 'Chữ đậm' },
    { id: 'simple', name: 'Đơn giản' },
  ];

  // Load current configuration when modal opens
  useEffect(() => {
    if (visible && block.configuration) {
      setTableName(block.configuration.tableName || block.name || '');
      setShowRowNumbers(block.configuration.showRowNumbers !== false);
      setMaxRowsPreview((block.configuration.maxRowsPreview || 3).toString());
      setBorderStyle(block.configuration.borderStyle || 'full');
      setHeaderStyle(block.configuration.headerStyle || 'colored');
      setSelectedTheme(block.configuration.themeColor || COLORS.success);
    }
  }, [visible, block]);

  const validateForm = (): boolean => {
    if (!tableName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên bảng');
      return false;
    }

    const previewRows = parseInt(maxRowsPreview, 10);
    if (isNaN(previewRows) || previewRows < 1 || previewRows > 10) {
      Alert.alert('Lỗi', 'Số dòng xem trước phải từ 1 đến 10');
      return false;
    }

    return true;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    const updates = {
      configuration: {
        ...block.configuration,
        tableName: tableName.trim(),
        showRowNumbers,
        maxRowsPreview: parseInt(maxRowsPreview, 10),
        borderStyle,
        headerStyle,
        themeColor: selectedTheme,
        _showCustomization: false, // Hide customization flag
      }
    };

    onSave(updates);
    onClose();
    
    Alert.alert(
      'Lưu thành công',
      'Cấu hình bảng đã được cập nhật.',
      [{ text: 'OK' }]
    );
  };

  const handleCancel = () => {
    // Reset form to original values
    if (block.configuration) {
      setTableName(block.configuration.tableName || block.name || '');
      setShowRowNumbers(block.configuration.showRowNumbers !== false);
      setMaxRowsPreview((block.configuration.maxRowsPreview || 3).toString());
      setBorderStyle(block.configuration.borderStyle || 'full');
      setHeaderStyle(block.configuration.headerStyle || 'colored');
      setSelectedTheme(block.configuration.themeColor || COLORS.success);
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Tùy chỉnh bảng số liệu</Text>
          <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Form */}
        <ScrollView style={styles.formContainer}>
          {/* Table Name */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tên bảng</Text>
            <TextInput
              style={styles.textInput}
              value={tableName}
              onChangeText={setTableName}
              placeholder="Tên bảng số liệu"
              placeholderTextColor={COLORS.textSecondary}
            />
            <Text style={styles.helperText}>Tên hiển thị của bảng</Text>
          </View>

          {/* Display Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cài đặt hiển thị</Text>
            
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.label}>Hiển thị số thứ tự</Text>
                <Text style={styles.helperText}>Cột số thứ tự ở đầu bảng</Text>
              </View>
              <Switch
                value={showRowNumbers}
                onValueChange={setShowRowNumbers}
                trackColor={{ false: COLORS.border, true: selectedTheme + '50' }}
                thumbColor={showRowNumbers ? selectedTheme : COLORS.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Số dòng xem trước</Text>
              <TextInput
                style={styles.textInput}
                value={maxRowsPreview}
                onChangeText={setMaxRowsPreview}
                keyboardType="numeric"
                placeholder="3"
                placeholderTextColor={COLORS.textSecondary}
              />
              <Text style={styles.helperText}>Số dòng hiển thị trong khối (1-10)</Text>
            </View>
          </View>

          {/* Theme Color */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Màu chủ đạo</Text>
            <View style={styles.colorGrid}>
              {themeOptions.map((theme, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.colorOption,
                    { backgroundColor: theme.value },
                    selectedTheme === theme.value && styles.selectedColor
                  ]}
                  onPress={() => setSelectedTheme(theme.value)}
                >
                  {selectedTheme === theme.value && (
                    <Ionicons name="checkmark" size={20} color={COLORS.surface} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.helperText}>Màu viền và header của bảng</Text>
          </View>

          {/* Border Style */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kiểu viền</Text>
            <View style={styles.optionsList}>
              {borderOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionItem,
                    borderStyle === option.id && styles.selectedOption
                  ]}
                  onPress={() => setBorderStyle(option.id)}
                >
                  <View style={styles.optionContent}>
                    <Text style={[
                      styles.optionText,
                      borderStyle === option.id && styles.selectedOptionText
                    ]}>
                      {option.name}
                    </Text>
                  </View>
                  {borderStyle === option.id && (
                    <Ionicons name="radio-button-on" size={20} color={selectedTheme} />
                  )}
                  {borderStyle !== option.id && (
                    <Ionicons name="radio-button-off" size={20} color={COLORS.textSecondary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Header Style */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kiểu header</Text>
            <View style={styles.optionsList}>
              {headerOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionItem,
                    headerStyle === option.id && styles.selectedOption
                  ]}
                  onPress={() => setHeaderStyle(option.id)}
                >
                  <View style={styles.optionContent}>
                    <Text style={[
                      styles.optionText,
                      headerStyle === option.id && styles.selectedOptionText
                    ]}>
                      {option.name}
                    </Text>
                  </View>
                  {headerStyle === option.id && (
                    <Ionicons name="radio-button-on" size={20} color={selectedTheme} />
                  )}
                  {headerStyle !== option.id && (
                    <Ionicons name="radio-button-off" size={20} color={COLORS.textSecondary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Preview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Xem trước</Text>
            <View style={[
              styles.previewContainer,
              { borderLeftColor: selectedTheme }
            ]}>
              <View style={[
                styles.previewHeader,
                headerStyle === 'colored' && { backgroundColor: selectedTheme + '15' }
              ]}>
                {showRowNumbers && (
                  <Text style={[
                    styles.previewHeaderText,
                    headerStyle === 'bold' && { fontWeight: 'bold' }
                  ]}>
                    #
                  </Text>
                )}
                <Text style={[
                  styles.previewHeaderText,
                  headerStyle === 'bold' && { fontWeight: 'bold' }
                ]}>
                  t (s)
                </Text>
                <Text style={[
                  styles.previewHeaderText,
                  headerStyle === 'bold' && { fontWeight: 'bold' }
                ]}>
                  d (m)
                </Text>
              </View>
              
              {Array.from({ length: parseInt(maxRowsPreview) || 3 }).map((_, index) => (
                <View key={index} style={[
                  styles.previewRow,
                  borderStyle === 'none' && { borderBottomWidth: 0 },
                  borderStyle === 'minimal' && { borderBottomWidth: 0.5 }
                ]}>
                  {showRowNumbers && (
                    <Text style={styles.previewCell}>{index + 1}</Text>
                  )}
                  <Text style={styles.previewCell}>{index}</Text>
                  <Text style={styles.previewCell}>0.{index + 123}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={handleCancel}
          >
            <Text style={[styles.buttonText, { color: COLORS.textSecondary }]}>
              Hủy
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.saveButton, { backgroundColor: selectedTheme }]}
            onPress={handleSave}
          >
            <Text style={[styles.buttonText, { color: COLORS.surface }]}>
              Lưu thay đổi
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
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  inputGroup: {
    marginTop: 16,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  switchLabel: {
    flex: 1,
    marginRight: 16,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 12,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: COLORS.text,
    borderWidth: 3,
  },
  optionsList: {
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedOption: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  optionContent: {
    flex: 1,
  },
  optionText: {
    fontSize: 14,
    color: COLORS.text,
  },
  selectedOptionText: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  previewContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    paddingVertical: 8,
  },
  previewHeaderText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '600',
  },
  previewRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 6,
  },
  previewCell: {
    flex: 1,
    fontSize: 11,
    color: COLORS.text,
    textAlign: 'center',
    fontFamily: 'monospace',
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
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  saveButton: {
    // backgroundColor set dynamically
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TableCustomizationModal;