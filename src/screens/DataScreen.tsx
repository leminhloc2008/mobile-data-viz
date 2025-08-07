import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { globalStyles } from '../styles/globalStyles';
import { COLORS } from '../constants/colors';
import { FunctionBlockType } from '../types/functionBlock.types';
import { useFunctionBlocks } from '../contexts/FunctionBlocksContext';
import {
  AddFunctionButton,
  FunctionSelectionMenu,
  FunctionBlocksContainer,
  ValueConfiguration,
  GraphConfiguration,
  TableConfiguration,
} from '../components/data';

const DataScreen: React.FC = () => {
  const { functionBlocks, addFunctionBlock } = useFunctionBlocks();
  const [showFunctionMenu, setShowFunctionMenu] = useState(false);
  const [showValueConfig, setShowValueConfig] = useState(false);
  const [showGraphConfig, setShowGraphConfig] = useState(false);
  const [showTableConfig, setShowTableConfig] = useState(false);

  const handleAddFunctionPress = () => {
    setShowFunctionMenu(true);
  };

  const handleFunctionSelect = (type: FunctionBlockType) => {
    setShowFunctionMenu(false);
    
    switch (type) {
      case 'value':
        setShowValueConfig(true);
        break;
      case 'graph':
        setShowGraphConfig(true);
        break;
      case 'table':
        setShowTableConfig(true);
        break;
    }
  };

  const handleCreateValue = (config: any) => {
    const blockName = `Giá trị ${config.symbol}`;
    addFunctionBlock('value', blockName, config.portSource, config);
  };

  const handleCreateGraph = (config: any) => {
    addFunctionBlock('graph', config.graphName, config.yAxis.portSource, config);
  };

  const handleCreateTable = (config: any) => {
    addFunctionBlock('table', config.tableName, config.portSource, config);
  };

  return (
    <View style={globalStyles.screen}>
      {/* Add Function Button */}
      <AddFunctionButton onPress={handleAddFunctionPress} />

      {/* Function Blocks Container */}
      <FunctionBlocksContainer functionBlocks={functionBlocks} />

      {/* Function Selection Menu */}
      <FunctionSelectionMenu
        visible={showFunctionMenu}
        onClose={() => setShowFunctionMenu(false)}
        onSelectFunction={handleFunctionSelect}
      />

      {/* Configuration Modals */}
      <ValueConfiguration
        visible={showValueConfig}
        onClose={() => setShowValueConfig(false)}
        onCreateValue={handleCreateValue}
      />

      <GraphConfiguration
        visible={showGraphConfig}
        onClose={() => setShowGraphConfig(false)}
        onCreateGraph={handleCreateGraph}
      />

      <TableConfiguration
        visible={showTableConfig}
        onClose={() => setShowTableConfig(false)}
        onCreateTable={handleCreateTable}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // Additional styles if needed
});

export default DataScreen;