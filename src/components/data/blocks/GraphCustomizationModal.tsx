// src/components/data/blocks/GraphCustomizationModal.tsx - Minor clean-up and consistency improvements
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { FunctionBlock } from '../../../types/functionBlock.types';

interface GraphCustomizationModalProps {
  visible: boolean;
  onClose: () => void;
  block: FunctionBlock;
  onSave: (updates: Partial<FunctionBlock>) => void;
}

const GraphCustomizationModal: React.FC<GraphCustomizationModalProps> = ({
  visible,
  onClose,
  block,
  onSave,
}) => {
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [pointSize, setPointSize] = useState(4);
  const [lineEnabled, setLineEnabled] = useState(false);
  const [selectedColor, setSelectedColor] = useState(COLORS.primary);
  const [showAxisLabels, setShowAxisLabels] = useState(true);
  const [enableZoom, setEnableZoom] = useState(true);
  const [enablePan, setEnablePan] = useState(true);

  const colorOptions = [
    { name: 'Xanh dương', value: COLORS.primary },
    { name: 'Tím', value: COLORS.secondary },
    { name: 'Xanh lá', value: COLORS.success },
    { name: 'Cam', value: COLORS.warning },
    { name: 'Đỏ', value: COLORS.danger },
    { name: 'Xám', value: COLORS.textSecondary },
  ];

  useEffect(() => {
    if (visible && block.configuration?.displayOptions) {
      const options = block.configuration.displayOptions;
      setShowGrid(options.showGrid !== false);
      setShowAxes(options.showAxes !== false);
      setPointSize(options.pointSize || 4);
      setLineEnabled(options.lineEnabled === true);
      setSelectedColor(options.colorScheme || COLORS.primary);
      setShowAxisLabels(options.showAxisLabels !== false);
      setEnableZoom(options.enableZoom !== false);
      setEnablePan(options.enablePan !== false);
    }
  }, [visible, block]);

  const handleSave = () => {
    const updates = {
      configuration: {
        ...block.configuration,
        displayOptions: {
          ...block.configuration?.displayOptions,
          showGrid,
          showAxes,
          pointSize,
          lineEnabled,
          colorScheme: selectedColor,
          showAxisLabels,
          enableZoom,
          enablePan,
        },
      }
    };

    onSave(updates);
    onClose();
    
    Alert.alert(
      'Lưu thành công',
      'Cấu hình đồ thị đã được cập nhật.',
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
        <View style={styles.header}>
          <Text style={styles.title}>Tùy chỉnh đồ thị</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.formContainer}>
          {/* Display Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hiển thị</Text>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.label}>Hiển thị lưới</Text>
                <Text style={styles.helperText}>Lưới phụ trợ cho đồ thị</Text>
              </View>
              <Switch value={showGrid} onValueChange={setShowGrid} trackColor={{ false: COLORS.border, true: selectedColor + '50' }} thumbColor={showGrid ? selectedColor : COLORS.textSecondary}/>
            </View>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.label}>Hiển thị trục</Text>
                <Text style={styles.helperText}>Trục X và Y của đồ thị</Text>
              </View>
              <Switch value={showAxes} onValueChange={setShowAxes} trackColor={{ false: COLORS.border, true: selectedColor + '50' }} thumbColor={showAxes ? selectedColor : COLORS.textSecondary}/>
            </View>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.label}>Hiển thị nhãn trục</Text>
                <Text style={styles.helperText}>Nhãn số trên các trục</Text>
              </View>
              <Switch value={showAxisLabels} onValueChange={setShowAxisLabels} trackColor={{ false: COLORS.border, true: selectedColor + '50' }} thumbColor={showAxisLabels ? selectedColor : COLORS.textSecondary}/>
            </View>
          </View>

          {/* Point Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Điểm dữ liệu</Text>
            <View style={styles.sliderGroup}>
              <Text style={styles.label}>Kích thước điểm: {pointSize}px</Text>
              <Slider
                style={styles.slider}
                minimumValue={2}
                maximumValue={10}
                value={pointSize}
                onValueChange={setPointSize}
                step={1}
                minimumTrackTintColor={selectedColor}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={selectedColor}
              />
            </View>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.label}>Nối điểm bằng đường</Text>
                <Text style={styles.helperText}>Vẽ đường nối giữa các điểm</Text>
              </View>
              <Switch value={lineEnabled} onValueChange={setLineEnabled} trackColor={{ false: COLORS.border, true: selectedColor + '50' }} thumbColor={lineEnabled ? selectedColor : COLORS.textSecondary}/>
            </View>
          </View>

          {/* Interaction Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tương tác</Text>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.label}>Cho phép zoom</Text>
                <Text style={styles.helperText}>Phóng to/thu nhỏ bằng 2 ngón</Text>
              </View>
              <Switch value={enableZoom} onValueChange={setEnableZoom} trackColor={{ false: COLORS.border, true: selectedColor + '50' }} thumbColor={enableZoom ? selectedColor : COLORS.textSecondary}/>
            </View>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Text style={styles.label}>Cho phép kéo</Text>
                <Text style={styles.helperText}>Di chuyển đồ thị bằng 1 ngón</Text>
              </View>
              <Switch value={enablePan} onValueChange={setEnablePan} trackColor={{ false: COLORS.border, true: selectedColor + '50' }} thumbColor={enablePan ? selectedColor : COLORS.textSecondary}/>
            </View>
          </View>

          {/* Color Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Màu sắc</Text>
            <View style={styles.colorGrid}>
              {colorOptions.map((color, index) => (
                <TouchableOpacity
                  key={index}
                  style={[ styles.colorOption, { backgroundColor: color.value }, selectedColor === color.value && styles.selectedColor ]}
                  onPress={() => setSelectedColor(color.value)}
                >
                  {selectedColor === color.value && (
                    <Ionicons name="checkmark" size={20} color={COLORS.surface} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={onClose}>
            <Text style={[styles.buttonText, { color: COLORS.textSecondary }]}>Hủy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.saveButton, { backgroundColor: selectedColor }]} onPress={handleSave}>
            <Text style={[styles.buttonText, { color: COLORS.surface }]}>Lưu thay đổi</Text>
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
    padding: 16,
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
    marginBottom: 16,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingVertical: 4,
  },
  switchLabel: {
    flex: 1,
    marginRight: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 2,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  sliderGroup: {
    marginBottom: 16,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedColor: {
    borderWidth: 3,
    borderColor: COLORS.text,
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
  saveButton: {},
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default GraphCustomizationModal;