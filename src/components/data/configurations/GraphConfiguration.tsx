// src/components/data/configurations/GraphConfiguration.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../../styles/globalStyles';
import { COLORS } from '../../../constants/colors';
import { GraphConfiguration as GraphConfigType } from '../../../types/functionBlock.types';
import { useData } from '../../../contexts/DataContext';
import Dropdown from '../../common/Dropdown';

interface GraphConfigurationProps {
  visible: boolean;
  onClose: () => void;
  onCreateGraph: (config: GraphConfigType) => void;
}

const GraphConfiguration: React.FC<GraphConfigurationProps> = ({
  visible,
  onClose,
  onCreateGraph,
}) => {
  const { portConfigurations } = useData();
  const [graphName, setGraphName] = useState('');
  const [yAxisPort, setYAxisPort] = useState<number | string | null>(null);
  const [yAxisName, setYAxisName] = useState('');
  const [xAxisPort, setXAxisPort] = useState<number | string | null>(null);
  const [xAxisName, setXAxisName] = useState('');

  const configuredPorts = portConfigurations.filter(port => port.sensorType !== null);

  // Create port options including time option
  const portOptions = [
    { label: 'Thời gian (s) - Tự động', value: 'time' },
    ...configuredPorts.map(port => ({
      label: `Cổng ${port.portNumber} - ${port.sensorType?.name || 'Unknown'}`,
      value: port.portNumber,
    }))
  ];

  const validateForm = (): boolean => {
    if (!graphName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên đồ thị');
      return false;
    }

    if (yAxisPort === null) {
      Alert.alert('Lỗi', 'Vui lòng chọn cổng cho trục tung');
      return false;
    }

    if (!yAxisName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên trục tung');
      return false;
    }

    if (xAxisPort === null) {
      Alert.alert('Lỗi', 'Vui lòng chọn cổng cho trục hoành');
      return false;
    }

    if (!xAxisName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên trục hoành');
      return false;
    }

    return true;
  };

  const handleCreateGraph = () => {
    if (!validateForm()) {
      return;
    }

    const config: GraphConfigType = {
      graphName: graphName.trim(),
      yAxis: {
        portSource: typeof yAxisPort === 'number' ? yAxisPort : (configuredPorts[0]?.portNumber || 1),
        name: yAxisName.trim(),
      },
      xAxis: {
        portSource: typeof xAxisPort === 'number' ? xAxisPort : (configuredPorts[0]?.portNumber || 1),
        name: xAxisName.trim(),
        isTime: xAxisPort === 'time',
      },
      displayOptions: {
        showGrid: true,
        showAxes: true,
        pointSize: 4,
        lineEnabled: false,
        colorScheme: COLORS.primary,
        showAxisLabels: true,
        enableZoom: true,
        enablePan: true,
      },
    };

    onCreateGraph(config);
    
    // Reset form
    resetForm();
    onClose();

    Alert.alert(
      'Tạo thành công',
      'Đồ thị đã được tạo thành công!',
      [{ text: 'OK' }]
    );
  };

  const resetForm = () => {
    setGraphName('');
    setYAxisPort(null);
    setYAxisName('');
    setXAxisPort(null);
    setXAxisName('');
  };

  // Auto-fill axis names based on selection
  const handleYAxisPortChange = (value: string | number) => {
    setYAxisPort(value);
    if (typeof value === 'number') {
      const port = configuredPorts.find(p => p.portNumber === value);
      if (port && port.sensorType) {
        setYAxisName(`${port.sensorType.name.split(' ')[0]} (${port.sensorType.unit})`);
      }
    }
  };

  const handleXAxisPortChange = (value: string | number) => {
    setXAxisPort(value);
    if (value === 'time') {
      setXAxisName('Thời gian (s)');
    } else if (typeof value === 'number') {
      const port = configuredPorts.find(p => p.portNumber === value);
      if (port && port.sensorType) {
        setXAxisName(`${port.sensorType.name.split(' ')[0]} (${port.sensorType.unit})`);
      }
    }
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
          <Text style={styles.title}>Cấu hình đồ thị</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Configuration Form */}
        <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
          {/* Graph Name Input */}
          <View style={styles.inputGroup}>
            <Text style={globalStyles.text}>Nhập tên đồ thị:</Text>
            <TextInput
              style={styles.textInput}
              value={graphName}
              onChangeText={setGraphName}
              placeholder="Ví dụ: Đồ thị d - t"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          {/* Y-Axis Configuration */}
          <View style={styles.axisSection}>
            <Text style={[globalStyles.subtitle, styles.axisSectionTitle]}>
              Trục tung (Y)
            </Text>
            
            <View style={styles.inputGroup}>
              <Dropdown
                label="Cổng"
                value={yAxisPort}
                options={portOptions.filter(opt => opt.value !== 'time')}
                onSelect={handleYAxisPortChange}
                placeholder="Chọn cổng cho trục tung"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={globalStyles.text}>Nhập tên trục tung:</Text>
              <TextInput
                style={styles.textInput}
                value={yAxisName}
                onChangeText={setYAxisName}
                placeholder="Ví dụ: Khoảng cách d (m)"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>

          {/* X-Axis Configuration */}
          <View style={styles.axisSection}>
            <Text style={[globalStyles.subtitle, styles.axisSectionTitle]}>
              Trục hoành (X)
            </Text>
            
            <View style={styles.inputGroup}>
              <Dropdown
                label="Cổng"
                value={xAxisPort}
                options={portOptions}
                onSelect={handleXAxisPortChange}
                placeholder="Chọn cổng cho trục hoành"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={globalStyles.text}>Nhập tên trục hoành:</Text>
              <TextInput
                style={styles.textInput}
                value={xAxisName}
                onChangeText={setXAxisName}
                placeholder="Ví dụ: thời gian (s)"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>Thời gian tự động:</Text> Sẽ tự động tạo trục thời gian dựa trên thứ tự dữ liệu nhận được.
              </Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>Đồ thị:</Text> Hỗ trợ zoom, pan và chọn điểm dữ liệu.
              </Text>
            </View>
          </View>

          {configuredPorts.length === 0 && (
            <View style={styles.warningContainer}>
              <Ionicons name="warning-outline" size={20} color={COLORS.warning} />
              <Text style={styles.warningText}>
                Chưa có cổng nào được cấu hình. Vui lòng cấu hình cảm biến trước.
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.createButton]}
            onPress={handleCreateGraph}
            disabled={configuredPorts.length === 0}
          >
            <Ionicons name="analytics-outline" size={20} color={COLORS.surface} />
            <Text style={[styles.buttonText, { color: COLORS.surface }]}>
              Tạo đồ thị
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
    marginBottom: 20,
    zIndex: 100,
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
  axisSection: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    zIndex: 50,
  },
  axisSectionTitle: {
    marginBottom: 16,
    color: COLORS.primary,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.primary,
    lineHeight: 18,
    marginBottom: 4,
  },
  infoBold: {
    fontWeight: '600',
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
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  createButton: {
    backgroundColor: COLORS.primary,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default GraphConfiguration;