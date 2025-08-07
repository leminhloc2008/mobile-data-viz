// src/components/data/blocks/TableOptionsMenu.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';

interface TableColumn {
  id: string;
  name: string;
  unit: string;
  type: 'data' | 'calculated';
  portSource?: number;
  formula?: string;
  formulaParams?: { A: number; B: number };
}

interface TableOptionsMenuProps {
  visible: boolean;
  onClose: () => void;
  onAction: (action: string, data?: any) => void;
  columns: TableColumn[];
  portSource: number;
}

const TableOptionsMenu: React.FC<TableOptionsMenuProps> = ({
  visible,
  onClose,
  onAction,
  columns,
  portSource,
}) => {
  const [activeTab, setActiveTab] = useState<'add' | 'delete' | 'customize'>('add');
  
  // Add Column State
  const [columnName, setColumnName] = useState('');
  const [columnUnit, setColumnUnit] = useState('');
  const [columnType, setColumnType] = useState<'data' | 'calculated'>('data');
  const [formulaA, setFormulaA] = useState('1');
  const [formulaB, setFormulaB] = useState('1');

  // Customize Column State
  const [selectedColumn, setSelectedColumn] = useState<TableColumn | null>(null);
  const [customizeName, setCustomizeName] = useState('');
  const [customizeUnit, setCustomizeUnit] = useState('');
  const [customizeA, setCustomizeA] = useState('1');
  const [customizeB, setCustomizeB] = useState('1');

  const handleAddColumn = () => {
    if (!columnName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên cột');
      return;
    }

    const newColumn: TableColumn = {
      id: `col_${Date.now()}`,
      name: columnName.trim(),
      unit: columnUnit.trim() || '',
      type: columnType,
      portSource: portSource,
    };

    if (columnType === 'calculated') {
      newColumn.formula = 'A*X^B';
      newColumn.formulaParams = {
        A: parseFloat(formulaA) || 1,
        B: parseFloat(formulaB) || 1,
      };
    }

    onAction('addColumn', newColumn);
    
    // Reset form
    setColumnName('');
    setColumnUnit('');
    setColumnType('data');
    setFormulaA('1');
    setFormulaB('1');
    
    Alert.alert('Thành công', 'Đã thêm cột mới');
  };

  const handleDeleteColumn = (columnId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa cột này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            onAction('deleteColumn', columnId);
            Alert.alert('Thành công', 'Đã xóa cột');
          }
        }
      ]
    );
  };

  const handleCustomizeColumn = () => {
    if (!selectedColumn || !customizeName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên cột');
      return;
    }

    const updatedColumn: TableColumn = {
      ...selectedColumn,
      name: customizeName.trim(),
      unit: customizeUnit.trim(),
    };

    if (selectedColumn.type === 'calculated') {
      updatedColumn.formulaParams = {
        A: parseFloat(customizeA) || 1,
        B: parseFloat(customizeB) || 1,
      };
    }

    onAction('customizeColumn', updatedColumn);
    setSelectedColumn(null);
    Alert.alert('Thành công', 'Đã cập nhật cột');
  };

  const startCustomizeColumn = (column: TableColumn) => {
    setSelectedColumn(column);
    setCustomizeName(column.name);
    setCustomizeUnit(column.unit);
    if (column.formulaParams) {
      setCustomizeA(column.formulaParams.A.toString());
      setCustomizeB(column.formulaParams.B.toString());
    }
    setActiveTab('customize');
  };

  const renderAddTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thêm cột mới</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Tên cột:</Text>
          <TextInput
            style={styles.textInput}
            value={columnName}
            onChangeText={setColumnName}
            placeholder="Ví dụ: v, a, F..."
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Đơn vị:</Text>
          <TextInput
            style={styles.textInput}
            value={columnUnit}
            onChangeText={setColumnUnit}
            placeholder="Ví dụ: m/s, m/s², N..."
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Loại cột:</Text>
          <View style={styles.typeButtons}>
            <TouchableOpacity
              style={[styles.typeButton, columnType === 'data' && styles.activeTypeButton]}
              onPress={() => setColumnType('data')}
            >
              <Text style={[styles.typeButtonText, columnType === 'data' && styles.activeTypeText]}>
                Dữ liệu gốc
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeButton, columnType === 'calculated' && styles.activeTypeButton]}
              onPress={() => setColumnType('calculated')}
            >
              <Text style={[styles.typeButtonText, columnType === 'calculated' && styles.activeTypeText]}>
                Tính toán
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {columnType === 'calculated' && (
          <>
            <View style={styles.formulaSection}>
              <Text style={styles.formulaTitle}>Công thức: A × X^B</Text>
              <Text style={styles.formulaDescription}>X = giá trị từ cổng {portSource}</Text>
            </View>

            <View style={styles.parameterRow}>
              <View style={styles.parameterInput}>
                <Text style={styles.inputLabel}>A =</Text>
                <TextInput
                  style={styles.parameterTextInput}
                  value={formulaA}
                  onChangeText={setFormulaA}
                  keyboardType="numeric"
                  placeholder="1"
                />
              </View>
              <View style={styles.parameterInput}>
                <Text style={styles.inputLabel}>B =</Text>
                <TextInput
                  style={styles.parameterTextInput}
                  value={formulaB}
                  onChangeText={setFormulaB}
                  keyboardType="numeric"
                  placeholder="1"
                />
              </View>
            </View>
          </>
        )}

        <TouchableOpacity style={styles.addButton} onPress={handleAddColumn}>
          <Ionicons name="add-circle-outline" size={20} color={COLORS.surface} />
          <Text style={styles.addButtonText}>Thêm cột</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderDeleteTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Xóa cột</Text>
        <Text style={styles.sectionDescription}>
          Chọn cột muốn xóa khỏi bảng
        </Text>

        {columns.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Không có cột nào để xóa</Text>
          </View>
        ) : (
          <View style={styles.columnList}>
            {columns.map(column => (
              <View key={column.id} style={styles.columnItem}>
                <View style={styles.columnInfo}>
                  <Text style={styles.columnName}>{column.name} ({column.unit})</Text>
                  <Text style={styles.columnType}>
                    {column.type === 'data' ? 'Dữ liệu gốc' : 'Tính toán'}
                    {column.type === 'calculated' && column.formulaParams && 
                      ` - A=${column.formulaParams.A}, B=${column.formulaParams.B}`
                    }
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteColumn(column.id)}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderCustomizeTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tùy chỉnh cột</Text>
        
        {!selectedColumn ? (
          <>
            <Text style={styles.sectionDescription}>
              Chọn cột muốn tùy chỉnh
            </Text>
            <View style={styles.columnList}>
              {columns.map(column => (
                <TouchableOpacity
                  key={column.id}
                  style={styles.columnItem}
                  onPress={() => startCustomizeColumn(column)}
                >
                  <View style={styles.columnInfo}>
                    <Text style={styles.columnName}>{column.name} ({column.unit})</Text>
                    <Text style={styles.columnType}>
                      {column.type === 'data' ? 'Dữ liệu gốc' : 'Tính toán'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setSelectedColumn(null)}
            >
              <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
              <Text style={styles.backButtonText}>Quay lại</Text>
            </TouchableOpacity>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Tên cột:</Text>
              <TextInput
                style={styles.textInput}
                value={customizeName}
                onChangeText={setCustomizeName}
                placeholder="Tên cột"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Đơn vị:</Text>
              <TextInput
                style={styles.textInput}
                value={customizeUnit}
                onChangeText={setCustomizeUnit}
                placeholder="Đơn vị"
              />
            </View>

            {selectedColumn.type === 'calculated' && (
              <>
                <View style={styles.formulaSection}>
                  <Text style={styles.formulaTitle}>Công thức: A × X^B</Text>
                </View>

                <View style={styles.parameterRow}>
                  <View style={styles.parameterInput}>
                    <Text style={styles.inputLabel}>A =</Text>
                    <TextInput
                      style={styles.parameterTextInput}
                      value={customizeA}
                      onChangeText={setCustomizeA}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.parameterInput}>
                    <Text style={styles.inputLabel}>B =</Text>
                    <TextInput
                      style={styles.parameterTextInput}
                      value={customizeB}
                      onChangeText={setCustomizeB}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </>
            )}

            <TouchableOpacity style={styles.saveButton} onPress={handleCustomizeColumn}>
              <Ionicons name="save-outline" size={20} color={COLORS.surface} />
              <Text style={styles.saveButtonText}>Lưu thay đổi</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );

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
          <Text style={styles.title}>Quản lý cột bảng</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'add' && styles.activeTab]}
            onPress={() => setActiveTab('add')}
          >
            <Ionicons 
              name="add-outline" 
              size={18} 
              color={activeTab === 'add' ? COLORS.success : COLORS.textSecondary} 
            />
            <Text style={[
              styles.tabText, 
              activeTab === 'add' && { ...styles.activeTabText, color: COLORS.success }
            ]}>
              Thêm cột
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'delete' && styles.activeTab]}
            onPress={() => setActiveTab('delete')}
          >
            <Ionicons 
              name="trash-outline" 
              size={18} 
              color={activeTab === 'delete' ? COLORS.danger : COLORS.textSecondary} 
            />
            <Text style={[
              styles.tabText, 
              activeTab === 'delete' && { ...styles.activeTabText, color: COLORS.danger }
            ]}>
              Xóa cột
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'customize' && styles.activeTab]}
            onPress={() => setActiveTab('customize')}
          >
            <Ionicons 
              name="settings-outline" 
              size={18} 
              color={activeTab === 'customize' ? COLORS.primary : COLORS.textSecondary} 
            />
            <Text style={[
              styles.tabText, 
              activeTab === 'customize' && { ...styles.activeTabText, color: COLORS.primary }
            ]}>
              Tùy chỉnh
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'add' && renderAddTab()}
        {activeTab === 'delete' && renderDeleteTab()}
        {activeTab === 'customize' && renderCustomizeTab()}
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTab: {
    borderBottomWidth: 3,
  },
  tabText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
    fontWeight: '500',
  },
  activeTabText: {
    fontWeight: '600',
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  activeTypeButton: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success + '10',
  },
  typeButtonText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  activeTypeText: {
    color: COLORS.success,
    fontWeight: '600',
  },
  formulaSection: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  formulaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    fontFamily: 'monospace',
  },
  formulaDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  parameterRow: {
    flexDirection: 'row',
    gap: 16,
  },
  parameterInput: {
    flex: 1,
  },
  parameterTextInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 16,
  },
  addButtonText: {
    color: COLORS.surface,
    fontWeight: '600',
    marginLeft: 8,
  },
  columnList: {
    gap: 8,
  },
  columnItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  columnInfo: {
    flex: 1,
  },
  columnName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  columnType: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: COLORS.primary,
    marginLeft: 4,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 16,
  },
  saveButtonText: {
    color: COLORS.surface,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default TableOptionsMenu;