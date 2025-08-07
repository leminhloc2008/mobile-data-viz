import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { FunctionBlockType } from '../../../types/functionBlock.types';

interface ThreeDotsMenuProps {
  visible: boolean;
  onClose: () => void;
  onAction: (action: string) => void;
  blockType: FunctionBlockType;
  blockName: string;
}

const ThreeDotsMenu: React.FC<ThreeDotsMenuProps> = ({
  visible,
  onClose,
  onAction,
  blockType,
  blockName,
}) => {
  const handleAction = (action: string) => {
    if (action === 'delete') {
      Alert.alert(
        'Xác nhận xóa',
        `Bạn có chắc chắn muốn xóa khối "${blockName}"?`,
        [
          { text: 'Hủy', style: 'cancel', onPress: onClose },
          {
            text: 'Xóa',
            style: 'destructive',
            onPress: () => {
              onAction(action);
              onClose();
            },
          },
        ]
      );
    } else if (action === 'reset') {
      Alert.alert(
        'Xác nhận đặt lại',
        `Bạn có chắc chắn muốn đặt lại cấu hình của khối "${blockName}" về mặc định?`,
        [
          { text: 'Hủy', style: 'cancel', onPress: onClose },
          {
            text: 'Đặt lại',
            onPress: () => {
              onAction(action);
              onClose();
            },
          },
        ]
      );
    } else {
      onAction(action);
      onClose();
    }
  };

  // Define menu options based on block type
  const getMenuOptions = () => {
    const baseOptions = [
      {
        id: 'customize',
        title: 'Tùy chỉnh',
        icon: 'settings-outline' as keyof typeof Ionicons.glyphMap,
        color: COLORS.primary,
      },
      {
        id: 'reset',
        title: 'Cài đặt lại',
        icon: 'refresh-outline' as keyof typeof Ionicons.glyphMap,
        color: COLORS.warning,
      },
      {
        id: 'delete',
        title: 'Xóa',
        icon: 'trash-outline' as keyof typeof Ionicons.glyphMap,
        color: COLORS.danger,
      },
    ];

    // Add specific options based on block type
    if (blockType === 'graph') {
      return [
        {
          id: 'process',
          title: 'Xử lí số liệu',
          icon: 'calculator-outline' as keyof typeof Ionicons.glyphMap,
          color: COLORS.secondary,
        },
        {
          id: 'fit_function',
          title: 'Khớp hàm',
          icon: 'trending-up-outline' as keyof typeof Ionicons.glyphMap,
          color: COLORS.secondary,
        },
        {
          id: 'explore',
          title: 'Tìm hiểu',
          icon: 'search-outline' as keyof typeof Ionicons.glyphMap,
          color: COLORS.secondary,
        },
        ...baseOptions,
      ];
    } else if (blockType === 'table') {
      return [
        {
          id: 'add_column',
          title: 'Thêm cột',
          icon: 'add-circle-outline' as keyof typeof Ionicons.glyphMap,
          color: COLORS.success,
        },
        {
          id: 'delete_column',
          title: 'Xóa cột',
          icon: 'remove-circle-outline' as keyof typeof Ionicons.glyphMap,
          color: COLORS.warning,
        },
        {
          id: 'customize_column',
          title: 'Tùy chỉnh cột',
          icon: 'options-outline' as keyof typeof Ionicons.glyphMap,
          color: COLORS.primary,
        },
        ...baseOptions,
      ];
    }

    return baseOptions;
  };

  const menuOptions = getMenuOptions();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.menuContainer}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>Tùy chọn khối chức năng</Text>
            <Text style={styles.blockName}>{blockName}</Text>
          </View>

          <View style={styles.optionsList}>
            {menuOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.menuOption}
                onPress={() => handleAction(option.id)}
              >
                <View style={[styles.optionIcon, { backgroundColor: option.color + '20' }]}>
                  <Ionicons 
                    name={option.icon} 
                    size={20} 
                    color={option.color} 
                  />
                </View>
                <Text style={[styles.optionText, { color: option.color }]}>
                  {option.title}
                </Text>
                <Ionicons 
                  name="chevron-forward" 
                  size={16} 
                  color={COLORS.textSecondary} 
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Text style={styles.closeButtonText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  menuContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    width: '100%',
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  menuHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  blockName: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  optionsList: {
    paddingVertical: 8,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border + '50',
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  closeButton: {
    margin: 16,
    backgroundColor: COLORS.textSecondary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ThreeDotsMenu;