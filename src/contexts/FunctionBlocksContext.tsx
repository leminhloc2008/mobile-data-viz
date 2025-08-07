import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FunctionBlock, FunctionBlockType } from '../types/functionBlock.types';

interface FunctionBlocksContextType {
  functionBlocks: FunctionBlock[];
  addFunctionBlock: (type: FunctionBlockType, name: string, portSource: number, configuration?: any) => void;
  removeFunctionBlock: (id: string) => void;
  updateFunctionBlock: (id: string, updates: Partial<FunctionBlock>) => void;
  getFunctionBlocksByType: (type: FunctionBlockType) => FunctionBlock[];
}

const FunctionBlocksContext = createContext<FunctionBlocksContextType | undefined>(undefined);

export const FunctionBlocksProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [functionBlocks, setFunctionBlocks] = useState<FunctionBlock[]>([]);

  const addFunctionBlock = (type: FunctionBlockType, name: string, portSource: number, configuration: any = {}) => {
    const newBlock: FunctionBlock = {
      id: `${type}_${Date.now()}`,
      type,
      name,
      portSource,
      configuration,
      createdAt: new Date().toISOString(),
    };

    setFunctionBlocks(prev => [...prev, newBlock]);
  };

  const removeFunctionBlock = (id: string) => {
    setFunctionBlocks(prev => prev.filter(block => block.id !== id));
  };

  const updateFunctionBlock = (id: string, updates: Partial<FunctionBlock>) => {
    setFunctionBlocks((prev: FunctionBlock[]) =>
      prev.map((block: FunctionBlock) =>
        block.id === id ? { ...block, ...updates } : block
      )
    );
  };

  const getFunctionBlocksByType = (type: FunctionBlockType): FunctionBlock[] => {
    return functionBlocks.filter(block => block.type === type);
  };

  return (
    <FunctionBlocksContext.Provider value={{
      functionBlocks,
      addFunctionBlock,
      removeFunctionBlock,
      updateFunctionBlock,
      getFunctionBlocksByType,
    }}>
      {children}
    </FunctionBlocksContext.Provider>
  );
};

export const useFunctionBlocks = () => {
  const context = useContext(FunctionBlocksContext);
  if (context === undefined) {
    throw new Error('useFunctionBlocks must be used within a FunctionBlocksProvider');
  }
  return context;
};
