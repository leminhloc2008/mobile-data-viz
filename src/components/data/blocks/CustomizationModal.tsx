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

interface CustomizationModalProps {
  visible: boolean;
  onClose: () => void;
  block: FunctionBlock;
  onSave: (updates: any) => void;
}

const CustomizationModal: React.FC<CustomizationModalProps> = ({
  visible,
  onClose,
  block,
  onSave,
}) => {
  // Form state
  const [symbol, setSymbol] = useState('');
  const [fontSize, setFontSize] = useState('20');
  const [displayPrecision, setDisplayPrecision] = useState('3');
  const [showBorder, setShowBorder] = useState(true);
  const [selectedColor, setSelectedColor] = useState(COLORS.secondary);

  // Available colors for customization
  const colorOptions = [
    { name: 'Xanh dương', value: COLORS.primary },
    { name: 'Tím', value: COLORS.secondary },
    { name: 'Xanh lá', value: COLORS.success },
    { name: 'Cam', value: COLORS.warning },
    { name: 'Đỏ', value: COLORS.danger },
    { name: 'Xám', value: COLORS.textSecondary },
  ];

  // Load current configuration when modal opens
  useEffect(() => {
    if (visible && block.configuration) {
      setSymbol(block.configuration.symbol || 'V');
      setFontSize((block.configuration.fontSize || 20).toString());
      setDisplayPrecision((block.configuration.displayPrecision || 3).toString());
      setShowBorder(block.configuration.showBorder !== false);
      setSelectedColor(block.configuration.customColor || COLORS.secondary);
    }
  }, [visible, block]);

  const validateForm = (): boolean => {
    if (!symbol.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập ký hiệu');
      return false;
    }

    const fontSizeNum = parseInt(fontSize, 10);
    if (isNaN(fontSizeNum) || fontSizeNum < 12 || fontSizeNum > 48) {
      Alert.alert('Lỗi', 'Kích thước chữ phải từ 12 đến 48');
      return false;
    }

    const precisionNum = parseInt(displayPrecision, 10);
    if (isNaN(precisionNum) || precisionNum < 0 || precisionNum > 6) {
      Alert.alert('Lỗi', 'Độ chính xác phải từ 0 đến 6');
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
        symbol: symbol.trim(),
        fontSize: parseInt(fontSize, 10),
        displayPrecision: parseInt(displayPrecision, 10),
        showBorder,
        customColor: selectedColor,
        _showCustomization: false, // Hide customization flag
      }
    };

    onSave(updates);
    onClose();
    
    Alert.alert(
      'Lưu thành công',
      'Cấu hình khối giá trị đã được cập nhật.',
      [{ text: 'OK' }]
    );
  };

  const handleCancel = () => {
    // Reset form to original values
    if (block.configuration) {
      setSymbol(block.configuration.symbol || 'V');
      setFontSize((block.configuration.fontSize || 20).toString());
      setDisplayPrecision((block.configuration.displayPrecision || 3).toString());
      setShowBorder(block.configuration.showBorder !== false);
      setSelectedColor(block.configuration.customColor || COLORS.secondary);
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
          <Text style={styles.title}>Tùy chỉnh khối giá trị</Text>
          <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Form */}
        <ScrollView style={styles.formContainer}>
          {/* Symbol Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ký hiệu đại lượng</Text>
            <TextInput
              style={styles.textInput}
              value={symbol}
              onChangeText={setSymbol}
              placeholder="Ví dụ: d, T, v..."
              placeholderTextColor={COLORS.textSecondary}
              maxLength={5}
            />
            <Text style={styles.helperText}>Ký hiệu hiển thị trong công thức (tối đa 5 ký tự)</Text>
          </View>

          {/* Font Size */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kích thước chữ</Text>
            <TextInput
              style={styles.textInput}
              value={fontSize}
              onChangeText={setFontSize}
              placeholder="20"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
            />
            <Text style={styles.helperText}>Kích thước từ 12 đến 48 pixel</Text>
          </View>

          {/* Display Precision */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Độ chính xác</Text>
            <TextInput
              style={styles.textInput}
              value={displayPrecision}
              onChangeText={setDisplayPrecision}
              placeholder="3"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
            />
            <Text style={styles.helperText}>Số chữ số sau dấu phẩy (0-6)</Text>
          </View>

          {/* Color Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Màu chủ đạo</Text>
            <View style={styles.colorGrid}>
              {colorOptions.map((color, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color.value },
                    selectedColor === color.value && styles.selectedColor
                  ]}
                  onPress={() => setSelectedColor(color.value)}
                >
                  {selectedColor === color.value && (
                    <Ionicons name="checkmark" size={20} color={COLORS.surface} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.helperText}>Màu viền và biểu tượng của khối</Text>
          </View>

          {/* Border Toggle */}
          <View style={styles.section}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.sectionTitle}>Hiển thị viền màu</Text>
                <Text style={styles.helperText}>Viền màu bên trái khối</Text>
              </View>
              <Switch
                value={showBorder}
                onValueChange={setShowBorder}
                trackColor={{ false: COLORS.border, true: selectedColor + '50' }}
                thumbColor={showBorder ? selectedColor : COLORS.textSecondary}
              />
            </View>
          </View>

          {/* Preview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Xem trước</Text>
            <View style={[
              styles.previewContainer,
              showBorder && { borderLeftWidth: 4, borderLeftColor: selectedColor }
            ]}>
              <Text 
                style={[
                  styles.previewText,
                  { 
                    fontSize: parseInt(fontSize, 10) || 20,
                    color: COLORS.text,
                  }
                ]}
              >
                {symbol || 'V'} = 123.{Array(parseInt(displayPrecision, 10) || 3).fill('4').join('')} m
              </Text>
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
            style={[styles.actionButton, styles.saveButton, { backgroundColor: selectedColor }]}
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
    marginBottom: 8,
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    flex: 1,
    marginRight: 16,
  },
  previewContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewText: {
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textAlign: 'center',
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

export default CustomizationModal;