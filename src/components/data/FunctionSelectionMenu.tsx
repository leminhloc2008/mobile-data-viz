import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';
import { FunctionBlockType } from '../../types/functionBlock.types';

interface FunctionSelectionMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelectFunction: (type: FunctionBlockType) => void;
}

const FunctionSelectionMenu: React.FC<FunctionSelectionMenuProps> = ({
  visible,
  onClose,
  onSelectFunction,
}) => {
  const functionTypes = [
    {
      type: 'table' as FunctionBlockType,
      name: 'Bảng số liệu',
      icon: 'grid-outline' as keyof typeof Ionicons.glyphMap,
      description: 'Hiển thị dữ liệu dạng bảng',
      color: COLORS.success,
    },
    {
      type: 'graph' as FunctionBlockType,
      name: 'Đồ thị',
      icon: 'analytics-outline' as keyof typeof Ionicons.glyphMap,
      description: 'Biểu đồ và đồ thị thời gian thực',
      color: COLORS.primary,
    },
    {
      type: 'value' as FunctionBlockType,
      name: 'Giá trị',
      icon: 'speedometer-outline' as keyof typeof Ionicons.glyphMap,
      description: 'Hiển thị giá trị hiện tại',
      color: COLORS.secondary,
    },
  ];

  const handleSelectFunction = (type: FunctionBlockType) => {
    onSelectFunction(type);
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
          <Text style={styles.title}>Chọn loại khối chức năng</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Function Types List */}
        <View style={styles.functionList}>
          {functionTypes.map((func) => (
            <TouchableOpacity
              key={func.type}
              style={[styles.functionOption, { borderLeftColor: func.color }]}
              onPress={() => handleSelectFunction(func.type)}
            >
              <View style={[styles.iconContainer, { backgroundColor: func.color }]}>
                <Ionicons name={func.icon} size={28} color={COLORS.surface} />
              </View>
              <View style={styles.functionInfo}>
                <Text style={styles.functionName}>{func.name}</Text>
                <Text style={styles.functionDescription}>{func.description}</Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={20} 
                color={COLORS.textSecondary} 
              />
            </TouchableOpacity>
          ))}
        </View>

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
  functionList: {
    flex: 1,
    padding: 16,
  },
  functionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  functionInfo: {
    flex: 1,
  },
  functionName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  functionDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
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

export default FunctionSelectionMenu;