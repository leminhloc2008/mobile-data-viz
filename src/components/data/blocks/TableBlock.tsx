// src/components/data/blocks/TableBlock.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { FunctionBlock, TableColumn } from '../../../types/functionBlock.types';
import { useData } from '../../../contexts/DataContext';
import ThreeDotsMenu from './ThreeDotsMenu';
import TableOptionsMenu from './TableOptionsMenu';
import TableCustomizationModal from './TableCustomizationModal';

interface TableBlockProps {
  block: FunctionBlock;
  onDelete: (blockId: string) => void;
  onUpdate: (blockId: string, updates: Partial<FunctionBlock>) => void;
}

const TableBlock: React.FC<TableBlockProps> = ({
  block,
  onDelete,
  onUpdate,
}) => {
  const { getSensorDataByPort, portConfigurations } = useData();
  const [showMenu, setShowMenu] = useState(false);
  const [showFullTable, setShowFullTable] = useState(false);
  const [showTableOptions, setShowTableOptions] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);

  const screenWidth = Dimensions.get('window').width;
  const availableWidth = screenWidth - 64; // Account for padding

  // Get port info first
  const portInfo = portConfigurations.find(p => p.portNumber === block.portSource);

  // Get configuration with defaults
  const tableName = block.configuration?.tableName || block.name;
  const showRowNumbers = block.configuration?.showRowNumbers !== false;
  const maxRowsPreview = block.configuration?.maxRowsPreview || 3;
  const borderStyle = block.configuration?.borderStyle || 'full';
  const headerStyle = block.configuration?.headerStyle || 'colored';
  const themeColor = block.configuration?.themeColor || COLORS.success;
  
  const columns: TableColumn[] = block.configuration?.columns || [
    {
      id: 'time',
      name: 't',
      unit: 's',
      type: 'data',
      portSource: block.portSource,
    },
    {
      id: 'value',
      name: 'd',
      unit: portInfo?.sensorType?.unit || 'm',
      type: 'data',
      portSource: block.portSource,
    }
  ];

  const sensorData = getSensorDataByPort(block.portSource);

  // Calculate responsive column width
  const totalColumns = showRowNumbers ? columns.length + 1 : columns.length;
  const columnWidth = Math.max(70, availableWidth / Math.max(totalColumns, 2));

  // Calculate data for table
  const tableData = sensorData.map((data, index) => {
    const row: { [key: string]: any } = {};
    
    columns.forEach(column => {
      if (column.type === 'data') {
        if (column.id === 'time' || column.name.toLowerCase().includes('t')) {
          row[column.id] = index; // Simple time sequence
        } else {
          row[column.id] = data.value;
        }
      } else if (column.type === 'calculated' && column.formula && column.formulaParams) {
        // Calculate formula: A*X^B
        const X = data.value;
        const A = column.formulaParams.A;
        const B = column.formulaParams.B;
        row[column.id] = A * Math.pow(X, B);
      }
    });
    
    return row;
  });

  const handleMenuAction = (action: string) => {
    setShowMenu(false);
    
    switch (action) {
      case 'add_column':
      case 'delete_column':
      case 'customize_column':
        setShowTableOptions(true);
        break;
      case 'customize':
        setShowCustomization(true);
        break;
      case 'reset':
        onUpdate(block.id, {
          configuration: {
            ...block.configuration,
            columns: [
              { id: 'time', name: 't', unit: 's', type: 'data', portSource: block.portSource },
              { id: 'value', name: 'd', unit: portInfo?.sensorType?.unit || 'm', type: 'data', portSource: block.portSource }
            ],
            showRowNumbers: true,
            maxRowsPreview: 3,
            borderStyle: 'full',
            headerStyle: 'colored',
            themeColor: COLORS.success,
          }
        });
        break;
      case 'delete':
        onDelete(block.id);
        break;
    }
  };

  const handleTableOptionsAction = (action: string, data?: any) => {
    const currentColumns = columns || [];
    
    switch (action) {
      case 'addColumn':
        const updatedColumns = [...currentColumns, data];
        onUpdate(block.id, {
          configuration: {
            ...block.configuration,
            columns: updatedColumns,
          }
        });
        break;
      case 'deleteColumn':
        const filteredColumns = currentColumns.filter(col => col.id !== data);
        onUpdate(block.id, {
          configuration: {
            ...block.configuration,
            columns: filteredColumns,
          }
        });
        break;
      case 'customizeColumn':
        const customizedColumns = currentColumns.map(col => 
          col.id === data.id ? data : col
        );
        onUpdate(block.id, {
          configuration: {
            ...block.configuration,
            columns: customizedColumns,
          }
        });
        break;
    }
  };

  const renderTablePreview = () => (
    <View style={[
      styles.tableContainer,
      borderStyle === 'none' && { borderWidth: 0 },
      borderStyle === 'minimal' && { borderWidth: 0.5 },
    ]}>
      {/* Table Header */}
      <View style={[
        styles.tableHeader,
        headerStyle === 'colored' && { backgroundColor: themeColor + '15' },
        { borderBottomColor: themeColor }
      ]}>
        {showRowNumbers && (
          <View style={[styles.rowNumberHeader, { width: columnWidth * 0.6 }]}>
            <Text style={[
              styles.columnHeaderText,
              headerStyle === 'bold' && { fontWeight: 'bold' }
            ]}>
              #
            </Text>
          </View>
        )}
        {columns.map((column, index) => (
          <TouchableOpacity
            key={column.id}
            style={[
              styles.columnHeader,
              { width: columnWidth },
              index === columns.length - 1 && borderStyle !== 'full' && { borderRightWidth: 0 }
            ]}
            onPress={() => setShowTableOptions(true)}
          >
            <Text style={[
              styles.columnHeaderText,
              headerStyle === 'bold' && { fontWeight: 'bold' }
            ]} numberOfLines={1}>
              {column.name}
            </Text>
            <Text style={styles.columnUnitText} numberOfLines={1}>
              ({column.unit})
            </Text>
            <Ionicons name="ellipsis-horizontal" size={10} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>
      
      {/* Table Body */}
      <ScrollView style={styles.tableBody} nestedScrollEnabled={false}>
        {tableData.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={32} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Chưa có dữ liệu</Text>
          </View>
        ) : (
          <>
            {tableData.slice(0, maxRowsPreview).map((row, rowIndex) => (
              <View key={rowIndex} style={[
                styles.tableRow,
                borderStyle === 'none' && { borderBottomWidth: 0 },
                borderStyle === 'minimal' && { borderBottomWidth: 0.5 },
              ]}>
                {showRowNumbers && (
                  <View style={[
                    styles.rowNumberCell, 
                    { width: columnWidth * 0.6 },
                    borderStyle !== 'full' && { borderRightWidth: 0 }
                  ]}>
                    <Text style={styles.rowNumberText}>{rowIndex + 1}</Text>
                  </View>
                )}
                {columns.map((column, colIndex) => (
                  <View
                    key={column.id}
                    style={[
                      styles.tableCell,
                      { width: columnWidth },
                      colIndex === columns.length - 1 && borderStyle !== 'full' && { borderRightWidth: 0 }
                    ]}
                  >
                    <Text style={styles.tableCellText} numberOfLines={1}>
                      {typeof row[column.id] === 'number' 
                        ? row[column.id].toFixed(3)
                        : row[column.id] || '---'}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
            
            {tableData.length > maxRowsPreview && (
              <TouchableOpacity
                style={[styles.showMoreButton, { backgroundColor: themeColor + '08' }]}
                onPress={() => setShowFullTable(true)}
              >
                <Ionicons name="chevron-down" size={16} color={themeColor} />
                <Text style={[styles.showMoreText, { color: themeColor }]}>
                  Xem thêm {tableData.length - maxRowsPreview} dòng
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );

  const renderFullTableModal = () => (
    <Modal
      visible={showFullTable}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowFullTable(false)}
    >
      <View style={styles.fullTableModal}>
        {/* Header */}
        <View style={styles.fullTableHeader}>
          <View>
            <Text style={styles.fullTableTitle}>{tableName}</Text>
            <Text style={styles.fullTableSubtitle}>
              {tableData.length} dòng • {columns.length} cột
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => setShowFullTable(false)}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        
        {/* Full Table */}
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={styles.fullTable}>
            {/* Header */}
            <View style={styles.fullTableHeaderRow}>
              <View style={styles.rowNumberColumn}>
                <Text style={styles.fullColumnHeaderText}>#</Text>
              </View>
              {columns.map(column => (
                <View key={column.id} style={styles.fullColumnHeader}>
                  <Text style={styles.fullColumnHeaderText}>
                    {column.name}
                  </Text>
                  <Text style={styles.fullColumnUnitText}>
                    ({column.unit})
                  </Text>
                </View>
              ))}
            </View>
            
            {/* Data */}
            <ScrollView style={styles.fullTableBody}>
              {tableData.map((row, index) => (
                <View key={index} style={styles.fullTableRow}>
                  <View style={styles.rowNumberColumn}>
                    <Text style={styles.rowNumberText}>{index + 1}</Text>
                  </View>
                  {columns.map(column => (
                    <View key={column.id} style={styles.fullTableCell}>
                      <Text style={styles.fullTableCellText}>
                        {typeof row[column.id] === 'number' 
                          ? row[column.id].toFixed(3) 
                          : row[column.id] || '---'}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View style={[
      styles.container,
      { borderLeftColor: themeColor }
    ]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.typeIndicator}>
          <Ionicons name="grid-outline" size={16} color={themeColor} />
          <Text style={[styles.typeText, { color: themeColor }]}>Bảng</Text>
        </View>
        <TouchableOpacity onPress={() => setShowMenu(true)} style={styles.menuButton}>
          <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.tableName}>{tableName}</Text>

      {renderTablePreview()}

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerInfo}>
          <Ionicons name="hardware-chip-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.dataInfo}>
            Cổng {block.portSource} - {portInfo?.sensorType?.name || 'Unknown'}
          </Text>
        </View>
        <View style={styles.footerInfo}>
          <Ionicons name="bar-chart-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.dataInfo}>
            {tableData.length} dòng • {columns.length} cột
          </Text>
        </View>
      </View>

      <ThreeDotsMenu
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        onAction={handleMenuAction}
        blockType="table"
        blockName={tableName}
      />

      {renderFullTableModal()}
      
      <TableOptionsMenu
        visible={showTableOptions}
        onClose={() => setShowTableOptions(false)}
        onAction={handleTableOptionsAction}
        columns={columns}
        portSource={block.portSource}
      />

      <TableCustomizationModal
        visible={showCustomization}
        onClose={() => setShowCustomization(false)}
        block={block}
        onSave={(updates: Partial<FunctionBlock>) => {
          onUpdate(block.id, updates);
          setShowCustomization(false);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  menuButton: {
    padding: 4,
  },
  tableName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  // Responsive Table Styles
  tableContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    backgroundColor: COLORS.surface,
  },
  rowNumberHeader: {
    padding: 8,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    backgroundColor: COLORS.background,
  },
  columnHeader: {
    padding: 8,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
  },
  columnHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 2,
  },
  columnUnitText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  tableBody: {
    maxHeight: 150,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  rowNumberCell: {
    padding: 10,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
    backgroundColor: COLORS.background,
  },
  rowNumberText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  tableCell: {
    padding: 10,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  tableCellText: {
    fontSize: 12,
    color: COLORS.text,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  showMoreText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  footer: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dataInfo: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
  // Full Table Modal
  fullTableModal: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  fullTableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  fullTableTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  fullTableSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
  },
  fullTable: {
    flex: 1,
  },
  fullTableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.success + '20',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.success,
  },
  rowNumberColumn: {
    width: 50,
    padding: 12,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success + '10',
  },
  fullColumnHeader: {
    padding: 12,
    minWidth: 100,
    maxWidth: 150,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullColumnHeaderText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  fullColumnUnitText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  fullTableBody: {
    flex: 1,
  },
  fullTableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  fullTableCell: {
    padding: 12,
    minWidth: 100,
    maxWidth: 150,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullTableCellText: {
    fontSize: 12,
    color: COLORS.text,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
});

export default TableBlock;