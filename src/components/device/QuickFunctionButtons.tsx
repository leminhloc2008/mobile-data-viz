import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';
import { FunctionBlockType } from '../../types/functionBlock.types';
import { useFunctionBlocks } from '../../contexts/FunctionBlocksContext';
import { useData } from '../../contexts/DataContext';

interface QuickFunctionButtonsProps {
  onNavigateToData?: () => void;
}

const QuickFunctionButtons: React.FC<QuickFunctionButtonsProps> = ({
  onNavigateToData,
}) => {
  const { addFunctionBlock } = useFunctionBlocks();
  const { portConfigurations } = useData();

  const validateConfiguration = (): boolean => {
    const configuredPorts = portConfigurations.filter(port => port.sensorType !== null);
    
    if (configuredPorts.length === 0) {
      Alert.alert(
        'Chưa cấu hình cảm biến',
        'Vui lòng cấu hình ít nhất một cổng cảm biến trước khi tạo khối chức năng.',
        [{ text: 'OK' }]
      );
      return false;
    }
    
    return true;
  };

  const handleCreateFunction = (type: FunctionBlockType, title: string) => {
    if (!validateConfiguration()) {
      return;
    }

    // Find first configured port as default
    const defaultPort = portConfigurations.find(port => port.sensorType !== null);
    
    if (!defaultPort) {
      return;
    }

    // Create function block with default configuration
    const defaultName = `${title} ${Date.now()}`;
    addFunctionBlock(type, defaultName, defaultPort.portNumber, {
      quickCreated: true,
      createdFrom: 'device_screen',
    });

    Alert.alert(
      'Tạo thành công',
      `Đã tạo khối chức năng "${title}". Chuyển đến tab Dữ liệu để xem và cấu hình.`,
      [
        {
          text: 'Ở lại',
          style: 'cancel',
        },
        {
          text: 'Chuyển đến',
          onPress: onNavigateToData,
        },
      ]
    );
  };

  const quickFunctions = [
    {
      type: 'graph' as FunctionBlockType,
      title: 'Đồ thị',
      icon: 'analytics-outline' as keyof typeof Ionicons.glyphMap,
      color: COLORS.primary,
    },
    {
      type: 'value' as FunctionBlockType,
      title: 'Giá trị',
      icon: 'speedometer-outline' as keyof typeof Ionicons.glyphMap,
      color: COLORS.secondary,
    },
    {
      type: 'table' as FunctionBlockType,
      title: 'Bảng',
      icon: 'grid-outline' as keyof typeof Ionicons.glyphMap,
      color: COLORS.success,
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={globalStyles.title}>Chức năng nhanh</Text>
      <Text style={styles.description}>
        Tạo nhanh khối chức năng với cấu hình mặc định
      </Text>
      
      <View style={styles.buttonsContainer}>
        {quickFunctions.map((func) => (
          <TouchableOpacity
            key={func.type}
            style={[styles.functionButton, { borderColor: func.color }]}
            onPress={() => handleCreateFunction(func.type, func.title)}
          >
            <View style={[styles.iconContainer, { backgroundColor: func.color }]}>
              <Ionicons name={func.icon} size={24} color={COLORS.surface} />
            </View>
            <Text style={[styles.functionText, { color: func.color }]}>
              {func.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Container styling handled by parent card
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  functionButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 4,
    borderWidth: 2,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  functionText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default QuickFunctionButtons;