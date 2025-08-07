// src/components/data/blocks/GraphBlock.tsx - COMPLETE version with all features
import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Modal,
  PanResponder,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, {
  Circle,
  Line,
  Text as SvgText,
  G,
  Rect,
  Defs,
  ClipPath,
} from 'react-native-svg';
import { COLORS } from '../../../constants/colors';
import { FunctionBlock } from '../../../types/functionBlock.types';
import { useData } from '../../../contexts/DataContext';
import ThreeDotsMenu from './ThreeDotsMenu';
import GraphCustomizationModal from './GraphCustomizationModal';
import GraphOptionsMenu from './GraphOptionsMenu';

interface GraphPoint {
  x: number;
  y: number;
  timestamp: string;
}

interface GraphBlockProps {
  block: FunctionBlock;
  onDelete: (blockId: string) => void;
  onUpdate: (blockId: string, updates: Partial<FunctionBlock>) => void;
}

const GraphBlock: React.FC<GraphBlockProps> = ({
  block,
  onDelete,
  onUpdate,
}) => {
  const { getSensorDataByPort } = useData();
  const [showMenu, setShowMenu] = useState(false);
  const [showFullGraph, setShowFullGraph] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<GraphPoint | null>(null);
  const [selectedPoints, setSelectedPoints] = useState<GraphPoint[]>([]);

  // Viewport state for zoom/pan
  const [viewport, setViewport] = useState({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  });

  // Ref to track gesture state without causing re-renders
  const gestureState = useRef({
    isZooming: false,
    isPanning: false,
    initialDistance: 0,
    initialViewport: { scale: 1, offsetX: 0, offsetY: 0 },
    lastTap: 0,
  });

  const screenWidth = Dimensions.get('window').width - 32; // Container padding
  const graphHeight = 200;
  const fullScreenDimensions = Dimensions.get('window');

  // Graph margins for axes
  const MARGIN = { left: 50, right: 20, top: 20, bottom: 40 };

  // Get configuration with fallbacks
  const config = useMemo(() => block.configuration || {}, [block.configuration]);
  const yAxisConfig = useMemo(() =>
    config.yAxis || { portSource: block.portSource, name: 'Y-Axis' },
    [config.yAxis, block.portSource]
  );
  const xAxisConfig = useMemo(() =>
    config.xAxis || { portSource: block.portSource, name: 'X-Axis', isTime: false },
    [config.xAxis, block.portSource]
  );
  const displayOptions = useMemo(() =>
    config.displayOptions || {
      showGrid: true,
      showAxes: true,
      pointSize: 4,
      lineEnabled: false,
      colorScheme: COLORS.primary,
      showAxisLabels: true,
      enableZoom: true,
      enablePan: true,
    },
    [config.displayOptions]
  );

  // Get sensor data
  const yAxisData = useMemo(() =>
    getSensorDataByPort(yAxisConfig.portSource),
    [getSensorDataByPort, yAxisConfig.portSource]
  );
  const xAxisData = useMemo(() =>
    xAxisConfig.isTime ? [] : getSensorDataByPort(xAxisConfig.portSource),
    [getSensorDataByPort, xAxisConfig.portSource, xAxisConfig.isTime]
  );

  // Create graph points
  const graphPoints = useMemo<GraphPoint[]>(() => {
    if (yAxisData.length === 0) return [];

    if (xAxisConfig.isTime) {
      return yAxisData.map((data, index) => ({
        x: index,
        y: data.value,
        timestamp: data.timestamp,
      }));
    } else {
      const minLength = Math.min(yAxisData.length, xAxisData.length);
      if (minLength === 0) return [];
      return Array.from({ length: minLength }, (_, i) => ({
        x: xAxisData[i].value,
        y: yAxisData[i].value,
        timestamp: yAxisData[i].timestamp,
      }));
    }
  }, [yAxisData, xAxisData, xAxisConfig.isTime]);

  // Calculate graph bounds
  const bounds = useMemo(() => {
    if (graphPoints.length === 0) {
      return { minX: 0, maxX: 10, minY: 0, maxY: 10 };
    }
    const xValues = graphPoints.map(p => p.x);
    const yValues = graphPoints.map(p => p.y);
    const minX = Math.min(...xValues);
    const maxX = Math.max(...xValues);
    const minY = Math.min(...yValues);
    const maxY = Math.max(...yValues);
    const xPadding = (maxX - minX) * 0.1 || 1;
    const yPadding = (maxY - minY) * 0.1 || 1;
    return {
      minX: minX - xPadding,
      maxX: maxX + xPadding,
      minY: minY - yPadding,
      maxY: maxY + yPadding,
    };
  }, [graphPoints]);
  
  // Calculate distance between two touches
  const getTouchDistance = (touches: any[]) => {
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  };
  
  // FIXED: Pan responder with robust touch handling for pan, zoom, and tap
  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,

    onPanResponderGrant: (evt) => {
      const { touches } = evt.nativeEvent;
      const now = Date.now();

      // Double tap to reset
      if (now - gestureState.current.lastTap < 300) {
        setViewport({ scale: 1, offsetX: 0, offsetY: 0 });
        setSelectedPoint(null);
        setSelectedPoints([]);
        gestureState.current.lastTap = 0; // Prevent triple tap issues
        return;
      }
      gestureState.current.lastTap = now;
      
      if (touches.length === 2 && displayOptions.enableZoom) {
        // Start Zooming
        gestureState.current = {
          ...gestureState.current,
          isZooming: true,
          isPanning: false,
          initialDistance: getTouchDistance(touches),
          initialViewport: { ...viewport },
        };
      } else if (touches.length === 1 && displayOptions.enablePan) {
        // Start Panning
        gestureState.current = {
          ...gestureState.current,
          isPanning: true,
          isZooming: false,
          initialViewport: { ...viewport },
        };
      }
    },

    onPanResponderMove: (evt, reactGestureState) => {
      const { touches } = evt.nativeEvent;
      const { dx, dy } = reactGestureState;

      if (gestureState.current.isZooming && touches.length === 2) {
        // Zooming logic
        const currentDistance = getTouchDistance(touches);
        const scaleRatio = currentDistance / gestureState.current.initialDistance;
        let newScale = gestureState.current.initialViewport.scale * scaleRatio;
        newScale = Math.max(0.5, Math.min(10, newScale)); // Clamp zoom level
        
        setViewport(prev => ({ ...prev, scale: newScale }));

      } else if (gestureState.current.isPanning && touches.length === 1) {
        // Panning logic
        setViewport({
            ...viewport,
            offsetX: gestureState.current.initialViewport.offsetX + dx,
            offsetY: gestureState.current.initialViewport.offsetY + dy,
        });
      }
    },

    onPanResponderRelease: (evt, reactGestureState) => {
        // Check for a simple tap (minimal movement)
        if (Math.abs(reactGestureState.dx) < 5 && Math.abs(reactGestureState.dy) < 5) {
            const { locationX, locationY } = evt.nativeEvent;
            const nearest = findNearestPoint(locationX, locationY, screenWidth, graphHeight);
            
            if (nearest) {
                setSelectedPoint(nearest);
                setSelectedPoints(prev => {
                    const exists = prev.some(p => p.timestamp === nearest.timestamp);
                    if (exists) {
                        return prev.filter(p => p.timestamp !== nearest.timestamp); // Toggle selection
                    } else {
                        return [...prev, nearest];
                    }
                });
            } else {
              setSelectedPoint(null); // Deselect if tapping empty space
            }
        }
        
        // Reset gesture state
        gestureState.current.isZooming = false;
        gestureState.current.isPanning = false;
    },
    onPanResponderTerminate: () => {
        // Reset if the OS cancels the gesture
        gestureState.current.isZooming = false;
        gestureState.current.isPanning = false;
    },
  }), [displayOptions.enablePan, displayOptions.enableZoom, viewport, graphPoints]);

  // Convert data coordinates to visual coordinates within the untransformed plot area
  const dataToPlot = (dataX: number, dataY: number, plotWidth: number, plotHeight: number) => {
    const { minX, maxX, minY, maxY } = bounds;
    const xRange = (maxX - minX) || 1;
    const yRange = (maxY - minY) || 1;
    
    const x = ((dataX - minX) / xRange) * plotWidth;
    const y = (1 - (dataY - minY) / yRange) * plotHeight;
    
    return { x, y };
  };

  // Find nearest point to a touch location
  const findNearestPoint = (touchX: number, touchY: number, width: number, height: number): GraphPoint | null => {
    const plotWidth = width - MARGIN.left - MARGIN.right;
    const plotHeight = height - MARGIN.top - MARGIN.bottom;
    
    // Transform touch coordinates into the scaled/panned plot coordinate system
    const transformedTouchX = (touchX - MARGIN.left - viewport.offsetX) / viewport.scale;
    const transformedTouchY = (touchY - MARGIN.top - viewport.offsetY) / viewport.scale;

    let nearestPoint: GraphPoint | null = null;
    let minDistance = 20 / viewport.scale; // Touch radius, adjusted for zoom

    graphPoints.forEach(point => {
        const plotPos = dataToPlot(point.x, point.y, plotWidth, plotHeight);
        const distance = Math.sqrt(
            Math.pow(transformedTouchX - plotPos.x, 2) + Math.pow(transformedTouchY - plotPos.y, 2)
        );

        if (distance < minDistance) {
            minDistance = distance;
            nearestPoint = point;
        }
    });

    return nearestPoint;
  };
  
  // Generate visual elements like grid lines, axes, and points
  const renderGraphElements = (width: number, height: number) => {
    const plotWidth = width - MARGIN.left - MARGIN.right;
    const plotHeight = height - MARGIN.top - MARGIN.bottom;
    const { minX, maxX, minY, maxY } = bounds;

    // Grid Lines
    const gridLines = [];
    if (displayOptions.showGrid) {
        const xTickCount = 5;
        const yTickCount = 5;
        for (let i = 0; i <= xTickCount; i++) {
            const dataX = minX + (i / xTickCount) * (maxX - minX);
            const { x } = dataToPlot(dataX, minY, plotWidth, plotHeight);
            gridLines.push(<Line key={`v-${i}`} x1={x} y1={0} x2={x} y2={plotHeight} stroke={COLORS.border} strokeWidth={0.5} />);
        }
        for (let i = 0; i <= yTickCount; i++) {
            const dataY = minY + (i / yTickCount) * (maxY - minY);
            const { y } = dataToPlot(minX, dataY, plotWidth, plotHeight);
            gridLines.push(<Line key={`h-${i}`} x1={0} y1={y} x2={plotWidth} y2={y} stroke={COLORS.border} strokeWidth={0.5} />);
        }
    }
    
    // Data Points and Lines
    const pointsAndLines = graphPoints.map((point, index) => {
      const { x, y } = dataToPlot(point.x, point.y, plotWidth, plotHeight);
      const isSelected = selectedPoints.some(p => p.timestamp === point.timestamp);

      const lineSegment = displayOptions.lineEnabled && index > 0
        ? (() => {
            const prevPoint = graphPoints[index - 1];
            const prevPos = dataToPlot(prevPoint.x, prevPoint.y, plotWidth, plotHeight);
            return <Line key={`line-${index}`} x1={prevPos.x} y1={prevPos.y} x2={x} y2={y} stroke={displayOptions.colorScheme} strokeWidth={2} />;
          })()
        : null;
      
      return (
        <G key={`g-point-${index}`}>
          {lineSegment}
          <Circle
            key={`point-${index}`}
            cx={x}
            cy={y}
            r={isSelected ? displayOptions.pointSize + 2 : displayOptions.pointSize}
            fill={displayOptions.colorScheme}
            stroke={isSelected ? COLORS.success : 'none'}
            strokeWidth={2}
          />
        </G>
      );
    });

    return { gridLines, pointsAndLines };
  };

  const renderAxesAndLabels = (width: number, height: number) => {
    const plotWidth = width - MARGIN.left - MARGIN.right;
    const plotHeight = height - MARGIN.top - MARGIN.bottom;
    const { minX, maxX, minY, maxY } = bounds;
    const labels = [];
    
    // X-Axis Labels
    const xTickCount = 5;
    for (let i = 0; i <= xTickCount; i++) {
        const dataX = minX + (i / xTickCount) * (maxX - minX);
        const xPos = MARGIN.left + (i / xTickCount) * plotWidth;
        labels.push(
            <SvgText key={`xlabel-${i}`} x={xPos} y={height - MARGIN.bottom + 15} fill={COLORS.textSecondary} fontSize="10" textAnchor="middle">
                {dataX.toFixed(1)}
            </SvgText>
        );
    }
    
    // Y-Axis Labels
    const yTickCount = 5;
    for (let i = 0; i <= yTickCount; i++) {
        const dataY = minY + (i / yTickCount) * (maxY - minY);
        const yPos = height - MARGIN.bottom - (i / yTickCount) * plotHeight;
        labels.push(
            <SvgText key={`ylabel-${i}`} x={MARGIN.left - 8} y={yPos} fill={COLORS.textSecondary} fontSize="10" textAnchor="end" alignmentBaseline="middle">
                {dataY.toFixed(1)}
            </SvgText>
        );
    }

    return (
        <G>
            {/* Axes Lines */}
            <Line x1={MARGIN.left} y1={height - MARGIN.bottom} x2={width - MARGIN.right} y2={height - MARGIN.bottom} stroke={COLORS.text} strokeWidth={1} />
            <Line x1={MARGIN.left} y1={MARGIN.top} x2={MARGIN.left} y2={height - MARGIN.bottom} stroke={COLORS.text} strokeWidth={1} />
            {/* Labels */}
            {displayOptions.showAxisLabels && labels}
            {/* Titles */}
            <SvgText x={MARGIN.left + plotWidth / 2} y={height - 5} fill={COLORS.text} fontSize="12" textAnchor="middle">{xAxisConfig.name}</SvgText>
            <SvgText x={15} y={MARGIN.top + plotHeight / 2} fill={COLORS.text} fontSize="12" textAnchor="middle" transform={`rotate(-90, 15, ${MARGIN.top + plotHeight / 2})`}>{yAxisConfig.name}</SvgText>
        </G>
    );
  };
  
  const renderGraph = (width: number, height: number) => {
    const plotWidth = width - MARGIN.left - MARGIN.right;
    const plotHeight = height - MARGIN.top - MARGIN.bottom;
    const { gridLines, pointsAndLines } = renderGraphElements(width, height);

    return (
      <View style={styles.graphContainer} {...panResponder.panHandlers}>
        <Svg width={width} height={height}>
            <Defs>
                <ClipPath id="clip">
                    <Rect x="0" y="0" width={plotWidth} height={plotHeight} />
                </ClipPath>
            </Defs>
            
            {/* Axes and Labels (static part, not affected by pan/zoom) */}
            {displayOptions.showAxes && renderAxesAndLabels(width, height)}
            
            {/* This Group handles pan and zoom transformations */}
            <G transform={`translate(${MARGIN.left}, ${MARGIN.top}) translate(${viewport.offsetX}, ${viewport.offsetY}) scale(${viewport.scale})`}>
                <G clipPath="url(#clip)">
                    {/* Background of the plot area */}
                    <Rect x="0" y="0" width={plotWidth} height={plotHeight} fill={COLORS.background} />
                    
                    {/* Grid lines (inside the transformed group to move with pan/zoom) */}
                    {gridLines}
                    
                    {/* Data points and connecting lines */}
                    {pointsAndLines}
                </G>
            </G>
        </Svg>
      </View>
    );
  };

  const handleMenuAction = (action: string) => {
    setShowMenu(false);
    switch (action) {
      case 'customize':
        setShowCustomization(true);
        break;
      case 'process':
      case 'fit_function':
      case 'explore':
        setShowOptionsMenu(true);
        break;
      case 'reset':
        setViewport({ scale: 1, offsetX: 0, offsetY: 0 });
        setSelectedPoint(null);
        setSelectedPoints([]);
        break;
      case 'delete':
        onDelete(block.id);
        break;
    }
  };

   const renderFullGraphModal = () => (
    <Modal
        visible={showFullGraph}
        animationType="slide"
        onRequestClose={() => setShowFullGraph(false)}
    >
        <View style={styles.fullGraphModal}>
            <StatusBar hidden />
            <View style={styles.fullGraphHeader}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => setShowFullGraph(false)} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.fullGraphTitle}>{config.graphName || block.name}</Text>
                        <Text style={styles.fullGraphSubtitle}>
                            {graphPoints.length} điểm • {selectedPoints.length} đã chọn • Zoom: {viewport.scale.toFixed(1)}x
                        </Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.headerButton} onPress={() => handleMenuAction('reset')}>
                    <Ionicons name="refresh-outline" size={20} color={COLORS.textSecondary} />
                    <Text style={styles.headerButtonText}>Reset</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.fullGraphContent}>
                {renderGraph(fullScreenDimensions.width, fullScreenDimensions.height - 180)}
            </View>

            <View style={styles.fullGraphFooter}>
                {selectedPoint && (
                    <View style={styles.selectedPointDisplay}>
                        <Text style={styles.selectedPointText}>
                            Điểm cuối: ({selectedPoint.x.toFixed(2)}, {selectedPoint.y.toFixed(2)})
                        </Text>
                        <Text style={styles.selectedPointTime}>
                            {new Date(selectedPoint.timestamp).toLocaleTimeString()}
                        </Text>
                    </View>
                )}
                <View style={styles.interactionGuide}>
                    <View style={styles.guideItem}>
                        <Ionicons name="finger-print" size={16} color={COLORS.textSecondary} />
                        <Text style={styles.guideText}>1 ngón: Kéo / Chọn</Text>
                    </View>
                    <View style={styles.guideItem}>
                        <Ionicons name="resize-outline" size={16} color={COLORS.textSecondary} />
                        <Text style={styles.guideText}>2 ngón: Zoom</Text>
                    </View>
                    <View style={styles.guideItem}>
                        <Ionicons name="reload-outline" size={16} color={COLORS.textSecondary} />
                        <Text style={styles.guideText}>Double tap: Reset</Text>
                    </View>
                </View>
            </View>
        </View>
    </Modal>
  );

  return (
    <View style={[styles.container, { borderLeftColor: displayOptions.colorScheme }]}>
      <View style={styles.header}>
        <View style={styles.typeIndicator}>
          <Ionicons name="analytics-outline" size={16} color={displayOptions.colorScheme} />
          <Text style={[styles.typeText, { color: displayOptions.colorScheme }]}>Đồ thị</Text>
        </View>
        <TouchableOpacity onPress={() => setShowMenu(true)} style={styles.menuButton}>
          <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.graphTitle}>{config.graphName || block.name}</Text>
      
      {graphPoints.length > 0 ? (
        renderGraph(screenWidth, graphHeight)
      ) : (
        <View style={[styles.graphContainer, { height: graphHeight, justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={styles.dataInfo}>Không có dữ liệu để hiển thị.</Text>
        </View>
      )}

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: displayOptions.colorScheme + '15' }]}
          onPress={() => setShowFullGraph(true)}
        >
          <Ionicons name="expand-outline" size={16} color={displayOptions.colorScheme} />
          <Text style={[styles.controlText, { color: displayOptions.colorScheme }]}>
            Toàn màn hình
          </Text>
        </TouchableOpacity>
      </View>

      {selectedPoints.length > 0 && (
        <View style={styles.selectedPointInfo}>
            <Text style={styles.selectedPointsCount}>
                Đã chọn: {selectedPoints.length} điểm
            </Text>
        </View>
      )}

      <ThreeDotsMenu
        visible={showMenu}
        onClose={() => setShowMenu(false)}
        onAction={handleMenuAction}
        blockType="graph"
        blockName={config.graphName || block.name}
      />
      <GraphCustomizationModal
        visible={showCustomization}
        onClose={() => setShowCustomization(false)}
        block={block}
        onSave={(updates) => {
          onUpdate(block.id, updates);
          setShowCustomization(false);
        }}
      />
      <GraphOptionsMenu
        visible={showOptionsMenu}
        onClose={() => setShowOptionsMenu(false)}
        onAction={(action, data) => onUpdate(block.id, { configuration: { ...config, [action]: data } })}
        graphData={{
          points: graphPoints,
          xAxisData: graphPoints.map(p => p.x),
          yAxisData: graphPoints.map(p => p.y),
          minX: bounds.minX,
          maxX: bounds.maxX,
          minY: bounds.minY,
          maxY: bounds.maxY,
        }}
        currentConfig={config}
      />
      {renderFullGraphModal()}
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
  graphTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  graphContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    overflow: 'hidden',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  controlText: {
    fontSize: 12,
    fontWeight: '500',
  },
  selectedPointInfo: {
    backgroundColor: COLORS.background,
    borderRadius: 6,
    padding: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  selectedPointsCount: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '500',
  },
  dataInfo: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: 10,
  },
  // Full Screen Modal Styles
  fullGraphModal: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  fullGraphHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 40,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  fullGraphTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  fullGraphSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  headerButtonText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  fullGraphContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  fullGraphFooter: {
    padding: 16,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  interactionGuide: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  guideItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  guideText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  selectedPointDisplay: {
    backgroundColor: COLORS.primary + '10',
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
  },
  selectedPointText: {
    fontSize: 13,
    color: COLORS.text,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  selectedPointTime: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
});

export default GraphBlock;