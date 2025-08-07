// src/components/data/FunctionBlocksContainer.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';
import { FunctionBlock } from '../../types/functionBlock.types';
import { useFunctionBlocks } from '../../contexts/FunctionBlocksContext';
import { useData } from '../../contexts/DataContext';
import { ValueBlock, CustomizationModal, GraphBlock, TableBlock } from './blocks';

interface FunctionBlocksContainerProps {
  functionBlocks: FunctionBlock[];
}

const FunctionBlocksContainer: React.FC<FunctionBlocksContainerProps> = ({
  functionBlocks,
}) => {
  const { removeFunctionBlock, updateFunctionBlock } = useFunctionBlocks();
  const { portConfigurations, getSensorDataByPort } = useData();
  const [customizationBlock, setCustomizationBlock] = useState<FunctionBlock | null>(null);

  const handleUpdateBlock = (blockId: string, updates: Partial<FunctionBlock>) => {
    // Check if customization modal should be shown
    if (updates.configuration?._showCustomization) {
      const block = functionBlocks.find(b => b.id === blockId);
      if (block) {
        setCustomizationBlock(block);
      }
      return;
    }
    
    updateFunctionBlock(blockId, updates);
  };

  const handleCustomizationSave = (updates: any) => {
    if (customizationBlock) {
      updateFunctionBlock(customizationBlock.id, updates);
      setCustomizationBlock(null);
    }
  };

  if (functionBlocks.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="cube-outline" size={48} color={COLORS.textSecondary} />
        <Text style={styles.emptyTitle}>Chưa có khối chức năng</Text>
        <Text style={styles.emptyDescription}>
          Nhấn vào nút "+" để tạo khối chức năng đầu tiên
        </Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {functionBlocks.map((block) => {
          // Safety check for block structure
          if (!block || !block.id || !block.type) {
            return null;
          }

          // Ensure configuration exists
          if (!block.configuration) {
            block.configuration = {};
          }

          switch (block.type) {
            case 'value':
              return (
                <ValueBlock
                  key={block.id}
                  block={block}
                  onDelete={removeFunctionBlock}
                  onUpdate={handleUpdateBlock}
                />
              );
            case 'graph':
              return (
                <GraphBlock
                  key={block.id}
                  block={block}
                  onDelete={removeFunctionBlock}
                  onUpdate={handleUpdateBlock}
                />
              );
            case 'table':
              return (
                <TableBlock
                  key={block.id}
                  block={block}
                  onDelete={removeFunctionBlock}
                  onUpdate={handleUpdateBlock}
                />
              );
            default:
              return null;
          }
        })}
      </ScrollView>

      {/* Customization Modal */}
      <CustomizationModal
        visible={customizationBlock !== null}
        onClose={() => setCustomizationBlock(null)}
        block={customizationBlock || ({} as FunctionBlock)}
        onSave={handleCustomizationSave}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default FunctionBlocksContainer;