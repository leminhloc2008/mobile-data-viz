import { GraphPoint, DataProcessingOptions } from '../types/graph.types';

export class DataProcessing {
  /**
   * Apply moving average smoothing
   */
  static movingAverage(points: GraphPoint[], windowSize: number): GraphPoint[] {
    if (windowSize <= 1) return points;
    
    const smoothed: GraphPoint[] = [];
    const half = Math.floor(windowSize / 2);
    
    for (let i = 0; i < points.length; i++) {
      const start = Math.max(0, i - half);
      const end = Math.min(points.length - 1, i + half);
      
      let sumX = 0;
      let sumY = 0;
      let count = 0;
      
      for (let j = start; j <= end; j++) {
        sumX += points[j].x;
        sumY += points[j].y;
        count++;
      }
      
      smoothed.push({
        x: sumX / count,
        y: sumY / count,
        timestamp: points[i].timestamp,
      });
    }
    
    return smoothed;
  }

  /**
   * Apply exponential smoothing
   */
  static exponentialSmoothing(points: GraphPoint[], alpha: number = 0.3): GraphPoint[] {
    if (points.length === 0) return points;
    
    const smoothed: GraphPoint[] = [points[0]];
    
    for (let i = 1; i < points.length; i++) {
      const prevSmoothed = smoothed[i - 1];
      const current = points[i];
      
      smoothed.push({
        x: alpha * current.x + (1 - alpha) * prevSmoothed.x,
        y: alpha * current.y + (1 - alpha) * prevSmoothed.y,
        timestamp: current.timestamp,
      });
    }
    
    return smoothed;
  }

  /**
   * Filter data by value range
   */
  static filterByRange(
    points: GraphPoint[],
    minX: number,
    maxX: number,
    minY: number,
    maxY: number
  ): GraphPoint[] {
    return points.filter(point => 
      point.x >= minX && point.x <= maxX &&
      point.y >= minY && point.y <= maxY
    );
  }

  /**
   * Remove outliers using IQR method
   */
  static removeOutliers(points: GraphPoint[], field: 'x' | 'y' = 'y'): GraphPoint[] {
    if (points.length < 4) return points;
    
    const values = points.map(p => p[field]).sort((a, b) => a - b);
    const q1 = this.percentile(values, 25);
    const q3 = this.percentile(values, 75);
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    return points.filter(point => {
      const value = point[field];
      return value >= lowerBound && value <= upperBound;
    });
  }

  /**
   * Linear interpolation
   */
  static linearInterpolation(points: GraphPoint[], targetPoints: number): GraphPoint[] {
    if (points.length < 2 || targetPoints <= points.length) return points;
    
    const interpolated: GraphPoint[] = [];
    const step = (points.length - 1) / (targetPoints - 1);
    
    for (let i = 0; i < targetPoints; i++) {
      const position = i * step;
      const index = Math.floor(position);
      const fraction = position - index;
      
      if (index >= points.length - 1) {
        interpolated.push(points[points.length - 1]);
      } else {
        const p1 = points[index];
        const p2 = points[index + 1];
        
        interpolated.push({
          x: p1.x + fraction * (p2.x - p1.x),
          y: p1.y + fraction * (p2.y - p1.y),
          timestamp: p1.timestamp,
        });
      }
    }
    
    return interpolated;
  }

  /**
   * Calculate basic statistics
   */
  static calculateStatistics(points: GraphPoint[]): {
    count: number;
    meanX: number;
    meanY: number;
    stdX: number;
    stdY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    correlation: number;
  } {
    if (points.length === 0) {
      return {
        count: 0,
        meanX: 0,
        meanY: 0,
        stdX: 0,
        stdY: 0,
        minX: 0,
        maxX: 0,
        minY: 0,
        maxY: 0,
        correlation: 0,
      };
    }

    const xValues = points.map(p => p.x);
    const yValues = points.map(p => p.y);
    
    const meanX = this.mean(xValues);
    const meanY = this.mean(yValues);
    const stdX = this.standardDeviation(xValues);
    const stdY = this.standardDeviation(yValues);
    
    return {
      count: points.length,
      meanX,
      meanY,
      stdX,
      stdY,
      minX: Math.min(...xValues),
      maxX: Math.max(...xValues),
      minY: Math.min(...yValues),
      maxY: Math.max(...yValues),
      correlation: this.correlation(xValues, yValues),
    };
  }

  /**
   * Apply all processing options
   */
  static applyProcessing(points: GraphPoint[], options: DataProcessingOptions): GraphPoint[] {
    let processed = [...points];
    
    // Apply filtering
    if (options.filtering.enabled) {
      processed = this.filterByRange(
        processed,
        -Infinity,
        Infinity,
        options.filtering.minValue,
        options.filtering.maxValue
      );
    }
    
    // Apply smoothing
    if (options.smoothing.enabled) {
      if (options.smoothing.method === 'movingAverage') {
        processed = this.movingAverage(processed, options.smoothing.windowSize);
      } else if (options.smoothing.method === 'exponential') {
        processed = this.exponentialSmoothing(processed, 0.3);
      }
    }
    
    // Apply interpolation
    if (options.interpolation.enabled) {
      if (options.interpolation.method === 'linear') {
        processed = this.linearInterpolation(processed, options.interpolation.points);
      }
    }
    
    return processed;
  }

  // Helper methods
  private static mean(values: number[]): number {
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  private static standardDeviation(values: number[]): number {
    const mean = this.mean(values);
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return Math.sqrt(this.mean(squaredDiffs));
  }

  private static correlation(xValues: number[], yValues: number[]): number {
    if (xValues.length !== yValues.length || xValues.length < 2) return 0;
    
    const meanX = this.mean(xValues);
    const meanY = this.mean(yValues);
    
    let numerator = 0;
    let sumXSquared = 0;
    let sumYSquared = 0;
    
    for (let i = 0; i < xValues.length; i++) {
      const dx = xValues[i] - meanX;
      const dy = yValues[i] - meanY;
      
      numerator += dx * dy;
      sumXSquared += dx * dx;
      sumYSquared += dy * dy;
    }
    
    const denominator = Math.sqrt(sumXSquared * sumYSquared);
    return denominator === 0 ? 0 : numerator / denominator;
  }

  private static percentile(sortedValues: number[], percentile: number): number {
    const index = (percentile / 100) * (sortedValues.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;
    
    if (lower === upper) {
      return sortedValues[lower];
    }
    
    return sortedValues[lower] * (1 - weight) + sortedValues[upper] * weight;
  }
}