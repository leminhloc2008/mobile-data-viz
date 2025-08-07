export interface GraphPoint {
  x: number;
  y: number;
  timestamp: string;
}

export interface GraphData {
  points: GraphPoint[];
  xAxisData: number[];
  yAxisData: number[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface GraphViewport {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface TouchGestureState {
  isZooming: boolean;
  isPanning: boolean;
  isSelecting: boolean;
  initialDistance: number;
  initialCenter: { x: number; y: number };
  selectionStart: { x: number; y: number } | null;
  selectionEnd: { x: number; y: number } | null;
}

export interface DataProcessingOptions {
  smoothing: {
    enabled: boolean;
    method: 'movingAverage' | 'exponential';
    windowSize: number;
  };
  filtering: {
    enabled: boolean;
    minValue: number;
    maxValue: number;
  };
  interpolation: {
    enabled: boolean;
    method: 'linear' | 'polynomial';
    points: number;
  };
}

export interface FunctionFittingOptions {
  type: 'linear' | 'polynomial' | 'exponential' | 'logarithmic';
  degree?: number; // for polynomial
  showEquation: boolean;
  showRSquared: boolean;
  confidence: number;
}

export interface FittingResult {
  equation: string;
  rSquared: number;
  coefficients: number[];
  fittedPoints: GraphPoint[];
}

export interface GraphDisplayConfiguration {
  graphName: string;
  yAxis: {
    portSource: number;
    name: string;
  };
  xAxis: {
    portSource: number;
    name: string;
  };
  quickCreated?: boolean;
  createdFrom?: string;
  // New graph-specific config
  displayOptions: {
    showGrid: boolean;
    showAxes: boolean;
    pointSize: number;
    lineEnabled: boolean;
    colorScheme: string;
  };
  processing: DataProcessingOptions;
  fitting: FunctionFittingOptions | null;
}