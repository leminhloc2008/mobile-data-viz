import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { FunctionBlock } from '../../../types/functionBlock.types';
import { useData } from '../../../contexts/DataContext';
import ThreeDotsMenu from './ThreeDotsMenu';

interface ValueBlockProps {
  block: FunctionBlock;
  onDelete: (blockId: string) => void;
  onUpdate: (blockId: string, updates: Partial<FunctionBlock>) => void;
}

const ValueBlock: React.FC<ValueBlockProps> = ({
  block,
  onDelete,
  onUpdate,
}) => {
  const { getSensorDataByPort, portConfigurations } = useData();
  const [showMenu, setShowMenu] = useState(false);
  const [currentValue, setCurrentValue] = useState<number | null>(null);

  // Get port info and sensor data
  const portInfo = portConfigurations.find(p => p.portNumber === block.portSource);
  const sensorData = getSensorDataByPort(block.portSource);

  // Update current value when sensor data changes
  useEffect(() => {
    if (sensorData.length > 0) {
      const latestData = sensorData[sensorData.length - 1];
      setCurrentValue(latestData.value);
    } else {
      setCurrentValue(null);
    }
  }, [sensorData]);

  // Get configuration values with fallbacks
  const symbol = block.configuration?.symbol || 'V';
  const customColor = block.configuration?.customColor || COLORS.secondary;
  const displayPrecision = block.configuration?.displayPrecision || 3;
  const showBorder = block.configuration?.showBorder !== false; // default true
  const fontSize = block.configuration?.fontSize || 20;

  // Format the display value
  const formatValue = (value: number | null): string => {
    if (value === null) return '---';
    return value.toFixed(displayPrecision);
  };

  const displayValue = formatValue(currentValue);
  const unit = portInfo?.sensorType?.unit || '';

  const handleMenuAction = (action: string) => {
    setShowMenu(false);
    
    switch (action) {
      case 'customize':
        // Will be handled by parent component through onUpdate
        onUpdate(block.id, { 
          configuration: { 
            ...block.configuration, 
            _showCustomization: true 
          } 
        });
        break;
      case 'reset':
        onUpdate(block.id, {
          configuration: {
            symbol: block.configuration?.symbol || 'V',
            portSource: block.portSource,
            // Reset to defaults
            customColor: COLORS.secondary,
            displayPrecision: 3,
            showBorder: true,
            fontSize: 20,
          }
        });
        break;
      case 'delete':
        onDelete(block.id);
        break;
    }
  };

  return (
    <View style={[
      styles.container,
      showBorder && { borderLeftWidth: 4, borderLeftColor: customColor }
    ]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.typeIndicator}>
          <Ionicons name="speedometer-outline" size={16} color={customColor} />
          <Text style={[styles.typeText, { color: customColor }]}>Giá trị</Text>
        </View>
        
        <TouchableOpacity
          onPress={() => setShowMenu(true)}
          style={styles.menuButton}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Value Display */}
      <View style={[styles.valueContainer, { borderColor: customColor + '20' }]}>
        <Text 
          style={[
            styles.valueText, 
            { 
              fontSize: fontSize,
              color: COLORS.text,
              fontFamily: 'monospace'
            }
          ]}
        >
          {symbol} = {displayValue} {unit}
        </Text>
      </View>

      {/* Port Info */}
      <View style={styles.footer}>
        <Text style={styles.portInfo}>
          Cổng {block.portSource} - {portInfo?.sensorType?.name || 'Unknown'}
        </Text>
        <Text style={styles.dataStatus}>
          {sensorData.length > 0 ? `${sensorData.length} điểm dữ liệu` : 'Chưa có dữ liệu'}
        </Text>
      </View>

      {/* Three Dots Menu */}
      <ThreeDotsMenu
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        onAction={handleMenuAction}
        blockType="value"
        blockName={`Giá trị ${symbol}`}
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
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  valueContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    padding: 20,
    marginBottom: 12,
    alignItems: 'center',
  },
  valueText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  portInfo: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  dataStatus: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});

export default ValueBlock;