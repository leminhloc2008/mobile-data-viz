// src/types/functionBlock.types.ts - Updated with new graph features
export type FunctionBlockType = 'table' | 'graph' | 'value';

export interface FunctionBlock {
  id: string;
  type: FunctionBlockType;
  name: string;
  portSource: number;
  configuration: any;
  createdAt: string;
}

// Table column interface
export interface TableColumn {
  id: string;
  name: string;
  unit: string;
  type: 'data' | 'calculated';
  portSource?: number;
  formula?: string;
  formulaParams?: { A: number; B: number };
}

// Configuration interfaces for each function block type
export interface ValueConfiguration {
  symbol: string;
  portSource: number;
  quickCreated?: boolean;
  createdFrom?: string;
  // Customization options
  customColor?: string;
  displayPrecision?: number;
  fontSize?: number;
  showBorder?: boolean;
}

export interface GraphConfiguration {
  graphName: string;
  yAxis: {
    portSource: number;
    name: string;
  };
  xAxis: {
    portSource: number;
    name: string;
    isTime?: boolean; // NEW: indicates if this is a time-based axis
  };
  quickCreated?: boolean;
  createdFrom?: string;
  // Enhanced display options
  displayOptions?: {
    showGrid: boolean;
    showAxes: boolean;
    pointSize: number;
    lineEnabled: boolean;
    colorScheme: string;
    showAxisLabels?: boolean; // NEW
    enableZoom?: boolean; // NEW
    enablePan?: boolean; // NEW
  };
  processing?: any;
  fitting?: any;
  fittingResult?: any;
}

export interface TableConfiguration {
  tableName: string;
  portSource: number;
  quickCreated?: boolean;
  createdFrom?: string;
  // Table options
  columns?: TableColumn[];
  showRowNumbers?: boolean;
  maxRowsPreview?: number;
  // NEW: styling options
  borderStyle?: 'full' | 'minimal' | 'none';
  headerStyle?: 'colored' | 'bold' | 'simple';
  themeColor?: string;
}