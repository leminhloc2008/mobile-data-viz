import { SensorData } from '../types/sensor.types';
import { GraphPoint, GraphData, GraphViewport } from '../types/graph.types';

export class GraphUtils {
  /**
   * Convert sensor data to graph points
   */
  static createGraphData(
    xAxisData: SensorData[],
    yAxisData: SensorData[]
  ): GraphData {
    const points: GraphPoint[] = [];
    
    // Create points by matching timestamps or indices
    const minLength = Math.min(xAxisData.length, yAxisData.length);
    
    for (let i = 0; i < minLength; i++) {
      const xPoint = xAxisData[i];
      const yPoint = yAxisData[i];
      
      points.push({
        x: xPoint.value,
        y: yPoint.value,
        timestamp: yPoint.timestamp,
      });
    }

    const xValues = points.map(p => p.x);
    const yValues = points.map(p => p.y);

    return {
      points,
      xAxisData: xValues,
      yAxisData: yValues,
      minX: Math.min(...xValues),
      maxX: Math.max(...xValues),
      minY: Math.min(...yValues),
      maxY: Math.max(...yValues),
    };
  }

  /**
   * Calculate initial viewport for graph
   */
  static calculateInitialViewport(graphData: GraphData): GraphViewport {
    const padding = 0.1; // 10% padding
    const xRange = graphData.maxX - graphData.minX;
    const yRange = graphData.maxY - graphData.minY;

    return {
      xMin: graphData.minX - xRange * padding,
      xMax: graphData.maxX + xRange * padding,
      yMin: graphData.minY - yRange * padding,
      yMax: graphData.maxY + yRange * padding,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    };
  }

  /**
   * Convert screen coordinates to data coordinates
   */
  static screenToData(
    screenX: number,
    screenY: number,
    viewport: GraphViewport,
    graphWidth: number,
    graphHeight: number
  ): { x: number; y: number } {
    const dataX = viewport.xMin + (screenX / graphWidth) * (viewport.xMax - viewport.xMin);
    const dataY = viewport.yMax - (screenY / graphHeight) * (viewport.yMax - viewport.yMin);
    
    return { x: dataX, y: dataY };
  }

  /**
   * Convert data coordinates to screen coordinates
   */
  static dataToScreen(
    dataX: number,
    dataY: number,
    viewport: GraphViewport,
    graphWidth: number,
    graphHeight: number
  ): { x: number; y: number } {
    const screenX = ((dataX - viewport.xMin) / (viewport.xMax - viewport.xMin)) * graphWidth;
    const screenY = ((viewport.yMax - dataY) / (viewport.yMax - viewport.yMin)) * graphHeight;
    
    return { x: screenX, y: screenY };
  }

  /**
   * Find nearest point to touch location
   */
  static findNearestPoint(
    touchX: number,
    touchY: number,
    points: GraphPoint[],
    viewport: GraphViewport,
    graphWidth: number,
    graphHeight: number,
    threshold: number = 20
  ): GraphPoint | null {
    let nearestPoint: GraphPoint | null = null;
    let minDistance = threshold;

    for (const point of points) {
      const screenPos = this.dataToScreen(
        point.x,
        point.y,
        viewport,
        graphWidth,
        graphHeight
      );
      
      const distance = Math.sqrt(
        Math.pow(touchX - screenPos.x, 2) + Math.pow(touchY - screenPos.y, 2)
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestPoint = point;
      }
    }

    return nearestPoint;
  }

  /**
   * Calculate distance between two touch points
   */
  static getTouchDistance(touch1: any, touch2: any): number {
    return Math.sqrt(
      Math.pow(touch2.pageX - touch1.pageX, 2) + 
      Math.pow(touch2.pageY - touch1.pageY, 2)
    );
  }

  /**
   * Calculate center point between two touches
   */
  static getTouchCenter(touch1: any, touch2: any): { x: number; y: number } {
    return {
      x: (touch1.pageX + touch2.pageX) / 2,
      y: (touch1.pageY + touch2.pageY) / 2,
    };
  }

  /**
   * Apply zoom to viewport
   */
  static applyZoom(
    viewport: GraphViewport,
    scale: number,
    centerX: number,
    centerY: number,
    graphWidth: number,
    graphHeight: number
  ): GraphViewport {
    const dataCenter = this.screenToData(centerX, centerY, viewport, graphWidth, graphHeight);
    
    const xRange = viewport.xMax - viewport.xMin;
    const yRange = viewport.yMax - viewport.yMin;
    
    const newXRange = xRange / scale;
    const newYRange = yRange / scale;
    
    return {
      ...viewport,
      xMin: dataCenter.x - newXRange / 2,
      xMax: dataCenter.x + newXRange / 2,
      yMin: dataCenter.y - newYRange / 2,
      yMax: dataCenter.y + newYRange / 2,
      scale: viewport.scale * scale,
    };
  }

  /**
   * Apply pan to viewport
   */
  static applyPan(
    viewport: GraphViewport,
    deltaX: number,
    deltaY: number,
    graphWidth: number,
    graphHeight: number
  ): GraphViewport {
    const xRange = viewport.xMax - viewport.xMin;
    const yRange = viewport.yMax - viewport.yMin;
    
    const deltaDataX = (deltaX / graphWidth) * xRange;
    const deltaDataY = (deltaY / graphHeight) * yRange;
    
    return {
      ...viewport,
      xMin: viewport.xMin - deltaDataX,
      xMax: viewport.xMax - deltaDataX,
      yMin: viewport.yMin + deltaDataY,
      yMax: viewport.yMax + deltaDataY,
    };
  }

  /**
   * Reset viewport to show all data
   */
  static resetViewport(graphData: GraphData): GraphViewport {
    return this.calculateInitialViewport(graphData);
  }

  /**
   * Format axis label
   */
  static formatAxisLabel(value: number, precision: number = 2): string {
    if (Math.abs(value) >= 1000) {
      return (value / 1000).toFixed(1) + 'k';
    }
    return value.toFixed(precision);
  }

  /**
   * Generate grid lines
   */
  static generateGridLines(
    viewport: GraphViewport,
    maxLines: number = 10
  ): { xLines: number[]; yLines: number[] } {
    const xRange = viewport.xMax - viewport.xMin;
    const yRange = viewport.yMax - viewport.yMin;
    
    const xStep = this.calculateNiceStep(xRange, maxLines);
    const yStep = this.calculateNiceStep(yRange, maxLines);
    
    const xLines: number[] = [];
    const yLines: number[] = [];
    
    // Generate X grid lines
    const xStart = Math.ceil(viewport.xMin / xStep) * xStep;
    for (let x = xStart; x <= viewport.xMax; x += xStep) {
      xLines.push(x);
    }
    
    // Generate Y grid lines
    const yStart = Math.ceil(viewport.yMin / yStep) * yStep;
    for (let y = yStart; y <= viewport.yMax; y += yStep) {
      yLines.push(y);
    }
    
    return { xLines, yLines };
  }

  /**
   * Calculate nice step size for grid
   */
  private static calculateNiceStep(range: number, maxSteps: number): number {
    const roughStep = range / maxSteps;
    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const normalizedStep = roughStep / magnitude;
    
    let niceStep: number;
    if (normalizedStep <= 1) {
      niceStep = 1;
    } else if (normalizedStep <= 2) {
      niceStep = 2;
    } else if (normalizedStep <= 5) {
      niceStep = 5;
    } else {
      niceStep = 10;
    }
    
    return niceStep * magnitude;
  }
}