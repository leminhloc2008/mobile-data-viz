// src/components/data/blocks/GraphOptionsMenu.tsx - UI improvements and safer calculations
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';

// ... (interfaces remain the same) ...
interface GraphPoint {
  x: number;
  y: number;
  timestamp: string;
}
interface GraphData {
  points: GraphPoint[];
  xAxisData: number[];
  yAxisData: number[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}
interface DataProcessingOptions {
  smoothing: { enabled: boolean; method: 'movingAverage' | 'exponential'; windowSize: number; };
  filtering: { enabled: boolean; minValue: number; maxValue: number; };
  interpolation: { enabled: boolean; method: 'linear' | 'polynomial'; points: number; };
}
interface FunctionFittingOptions {
  type: 'linear' | 'polynomial' | 'exponential' | 'logarithmic';
  degree?: number;
  showEquation: boolean;
  showRSquared: boolean;
}
interface GraphOptionsMenuProps {
  visible: boolean;
  onClose: () => void;
  onAction: (action: string, data?: any) => void;
  graphData: GraphData;
  currentConfig: any;
}
type TabType = 'processing' | 'fitting' | 'explore';


const GraphOptionsMenu: React.FC<GraphOptionsMenuProps> = ({
  visible,
  onClose,
  onAction,
  graphData,
  currentConfig,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('processing');

  const [processingOptions, setProcessingOptions] = useState<DataProcessingOptions>({
    smoothing: { enabled: false, method: 'movingAverage', windowSize: 5 },
    filtering: { enabled: false, minValue: 0, maxValue: 100 },
    interpolation: { enabled: false, method: 'linear', points: 100 },
  });

  const [fittingOptions, setFittingOptions] = useState<FunctionFittingOptions>({
    type: 'linear',
    degree: 2,
    showEquation: true,
    showRSquared: true,
  });

  const statistics = useMemo(() => {
    if (graphData.points.length === 0) {
      return { count: 0, meanX: 0, meanY: 0, stdX: 0, stdY: 0, minX: 0, maxX: 0, minY: 0, maxY: 0, correlation: 0 };
    }
    const xValues = graphData.xAxisData;
    const yValues = graphData.yAxisData;
    const n = xValues.length;
    const meanX = xValues.reduce((s, v) => s + v, 0) / n;
    const meanY = yValues.reduce((s, v) => s + v, 0) / n;
    const stdX = Math.sqrt(xValues.reduce((s, v) => s + Math.pow(v - meanX, 2), 0) / n);
    const stdY = Math.sqrt(yValues.reduce((s, v) => s + Math.pow(v - meanY, 2), 0) / n);
    
    let num = 0, sumX2 = 0, sumY2 = 0;
    for (let i = 0; i < n; i++) {
        const dx = xValues[i] - meanX;
        const dy = yValues[i] - meanY;
        num += dx * dy;
        sumX2 += dx * dx;
        sumY2 += dy * dy;
    }
    const den = Math.sqrt(sumX2 * sumY2);
    const correlation = den === 0 ? 0 : num / den;
    
    return {
      count: n, meanX, meanY, stdX, stdY,
      minX: graphData.minX, maxX: graphData.maxX,
      minY: graphData.minY, maxY: graphData.maxY,
      correlation,
    };
  }, [graphData]);
  
  const handleApplyFitting = () => {
    if (graphData.points.length < 2) {
      Alert.alert('Lỗi', 'Cần ít nhất 2 điểm dữ liệu để khớp hàm');
      return;
    }
    // ... logic khớp hàm của bạn ở đây
    onAction('fitting', fittingOptions);
    Alert.alert('Thành công', 'Đã áp dụng cài đặt khớp hàm.');
  };

  const renderProcessingTab = () => (
    <ScrollView style={styles.tabContent}>
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Làm mượt dữ liệu</Text>
                <Switch value={processingOptions.smoothing.enabled} onValueChange={e => setProcessingOptions(p => ({...p, smoothing: {...p.smoothing, enabled: e}}))}/>
            </View>
            {/* Thêm các tùy chọn chi tiết nếu cần */}
        </View>
        <TouchableOpacity style={styles.applyButton} onPress={() => onAction('processing', processingOptions)}>
            <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.surface} />
            <Text style={styles.applyButtonText}>Áp dụng xử lý</Text>
        </TouchableOpacity>
    </ScrollView>
  );

  const renderFittingTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Loại hàm khớp</Text>
        <View style={styles.functionGrid}>
          {[
            { type: 'linear', name: 'Tuyến tính', available: true },
            { type: 'polynomial', name: 'Đa thức', available: false },
          ].map((func) => (
            <TouchableOpacity
              key={func.type}
              style={[ styles.functionCard, fittingOptions.type === func.type && styles.activeFunctionCard, !func.available && styles.disabledFunctionCard ]}
              onPress={() => {
                if (func.available) setFittingOptions(prev => ({ ...prev, type: func.type as any }));
                else Alert.alert('Sắp ra mắt', 'Chức năng này đang được phát triển.');
              }}
            >
              <Text style={[ styles.functionName, fittingOptions.type === func.type && styles.activeFunctionName ]}>
                {func.name} {!func.available && '(Soon)'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <TouchableOpacity style={styles.applyButton} onPress={handleApplyFitting}>
        <Ionicons name="trending-up-outline" size={20} color={COLORS.surface} />
        <Text style={styles.applyButtonText}>Áp dụng khớp hàm</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderExploreTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thống kê dữ liệu</Text>
        <View style={styles.statsGrid}>
            <View style={styles.statItem}><Text style={styles.statLabel}>Số điểm</Text><Text style={styles.statValue}>{statistics.count}</Text></View>
            <View style={styles.statItem}><Text style={styles.statLabel}>X Trung bình</Text><Text style={styles.statValue}>{statistics.meanX.toFixed(2)}</Text></View>
            <View style={styles.statItem}><Text style={styles.statLabel}>Y Trung bình</Text><Text style={styles.statValue}>{statistics.meanY.toFixed(2)}</Text></View>
            <View style={styles.statItem}><Text style={styles.statLabel}>Độ lệch chuẩn X</Text><Text style={styles.statValue}>{statistics.stdX.toFixed(2)}</Text></View>
            <View style={styles.statItem}><Text style={styles.statLabel}>Độ lệch chuẩn Y</Text><Text style={styles.statValue}>{statistics.stdY.toFixed(2)}</Text></View>
            <View style={styles.statItem}><Text style={styles.statLabel}>Tương quan</Text><Text style={styles.statValue}>{statistics.correlation.toFixed(3)}</Text></View>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Tùy chọn đồ thị</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.tabBar}>
          <TouchableOpacity style={[styles.tab, activeTab === 'processing' && styles.activeTab]} onPress={() => setActiveTab('processing')}>
            <Ionicons name="options-outline" size={18} color={activeTab === 'processing' ? COLORS.primary : COLORS.textSecondary} />
            <Text style={[styles.tabText, activeTab === 'processing' && styles.activeTabText]}>Xử lí</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, activeTab === 'fitting' && styles.activeTab]} onPress={() => setActiveTab('fitting')}>
            <Ionicons name="trending-up-outline" size={18} color={activeTab === 'fitting' ? COLORS.primary : COLORS.textSecondary} />
            <Text style={[styles.tabText, activeTab === 'fitting' && styles.activeTabText]}>Khớp hàm</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, activeTab === 'explore' && styles.activeTab]} onPress={() => setActiveTab('explore')}>
            <Ionicons name="search-outline" size={18} color={activeTab === 'explore' ? COLORS.primary : COLORS.textSecondary} />
            <Text style={[styles.tabText, activeTab === 'explore' && styles.activeTabText]}>Thống kê</Text>
          </TouchableOpacity>
        </View>
        {activeTab === 'processing' && renderProcessingTab()}
        {activeTab === 'fitting' && renderFittingTab()}
        {activeTab === 'explore' && renderExploreTab()}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
    modalContainer: { flex: 1, backgroundColor: COLORS.background },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.surface, },
    title: { fontSize: 18, fontWeight: '600', color: COLORS.text },
    closeButton: { padding: 4 },
    tabBar: { flexDirection: 'row', backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
    tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6 },
    activeTab: { borderBottomWidth: 2, borderBottomColor: COLORS.primary },
    tabText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
    activeTabText: { color: COLORS.primary, fontWeight: '600' },
    tabContent: { flex: 1, padding: 16 },
    section: { backgroundColor: COLORS.surface, borderRadius: 12, padding: 16, marginBottom: 16 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '600', color: COLORS.text },
    applyButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, borderRadius: 8, paddingVertical: 12, marginTop: 8, gap: 8 },
    applyButtonText: { color: COLORS.surface, fontSize: 16, fontWeight: '600' },
    functionGrid: { flexDirection: 'row', gap: 12 },
    functionCard: { flex: 1, padding: 16, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
    activeFunctionCard: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
    disabledFunctionCard: { opacity: 0.6 },
    functionName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
    activeFunctionName: { color: COLORS.primary },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    statItem: { flexBasis: '47%', backgroundColor: COLORS.background, padding: 12, borderRadius: 8, },
    statLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
    statValue: { fontSize: 18, fontWeight: '600', color: COLORS.text, fontFamily: 'monospace' },
});

export default GraphOptionsMenu;