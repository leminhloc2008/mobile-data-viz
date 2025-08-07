import { GraphPoint, FunctionFittingOptions, FittingResult } from '../types/graph.types';

export class CurveFitting {
  /**
   * Perform curve fitting based on options
   */
  static fitCurve(points: GraphPoint[], options: FunctionFittingOptions): FittingResult {
    switch (options.type) {
      case 'linear':
        return this.linearFit(points, options);
      case 'polynomial':
        return this.polynomialFit(points, options.degree || 2, options);
      case 'exponential':
        return this.exponentialFit(points, options);
      case 'logarithmic':
        return this.logarithmicFit(points, options);
      default:
        return this.linearFit(points, options);
    }
  }

  /**
   * Linear regression (y = ax + b)
   */
  static linearFit(points: GraphPoint[], options: FunctionFittingOptions): FittingResult {
    if (points.length < 2) {
      return this.createEmptyResult();
    }

    const n = points.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

    for (const point of points) {
      sumX += point.x;
      sumY += point.y;
      sumXY += point.x * point.y;
      sumXX += point.x * point.x;
    }

    const denominator = n * sumXX - sumX * sumX;
    if (Math.abs(denominator) < 1e-10) {
      return this.createEmptyResult();
    }

    const a = (n * sumXY - sumX * sumY) / denominator;
    const b = (sumY - a * sumX) / n;

    // Calculate R-squared
    const meanY = sumY / n;
    let ssRes = 0, ssTot = 0;

    for (const point of points) {
      const predicted = a * point.x + b;
      ssRes += (point.y - predicted) ** 2;
      ssTot += (point.y - meanY) ** 2;
    }

    const rSquared = ssTot === 0 ? 1 : 1 - (ssRes / ssTot);

    // Generate fitted points
    const minX = Math.min(...points.map(p => p.x));
    const maxX = Math.max(...points.map(p => p.x));
    const fittedPoints = this.generateFittedPoints(
      minX, maxX, 100, (x) => a * x + b
    );

    return {
      equation: `y = ${a.toFixed(3)}x + ${b.toFixed(3)}`,
      rSquared,
      coefficients: [a, b],
      fittedPoints,
    };
  }

  /**
   * Polynomial regression
   */
  static polynomialFit(points: GraphPoint[], degree: number, options: FunctionFittingOptions): FittingResult {
    if (points.length < degree + 1) {
      return this.createEmptyResult();
    }

    const n = points.length;
    const matrix: number[][] = [];
    const vector: number[] = [];

    // Build normal equations matrix
    for (let i = 0; i <= degree; i++) {
      const row: number[] = [];
      for (let j = 0; j <= degree; j++) {
        let sum = 0;
        for (const point of points) {
          sum += Math.pow(point.x, i + j);
        }
        row.push(sum);
      }
      matrix.push(row);

      // Build vector
      let sum = 0;
      for (const point of points) {
        sum += point.y * Math.pow(point.x, i);
      }
      vector.push(sum);
    }

    // Solve using Gaussian elimination
    const coefficients = this.gaussianElimination(matrix, vector);
    if (!coefficients) {
      return this.createEmptyResult();
    }

    // Calculate R-squared
    const meanY = points.reduce((sum, p) => sum + p.y, 0) / n;
    let ssRes = 0, ssTot = 0;

    for (const point of points) {
      const predicted = this.evaluatePolynomial(coefficients, point.x);
      ssRes += (point.y - predicted) ** 2;
      ssTot += (point.y - meanY) ** 2;
    }

    const rSquared = ssTot === 0 ? 1 : 1 - (ssRes / ssTot);

    // Generate equation string
    const terms: string[] = [];
    for (let i = coefficients.length - 1; i >= 0; i--) {
      const coeff = coefficients[i];
      if (Math.abs(coeff) < 1e-10) continue;

      let term = '';
      if (i === 0) {
        term = coeff.toFixed(3);
      } else if (i === 1) {
        term = `${coeff.toFixed(3)}x`;
      } else {
        term = `${coeff.toFixed(3)}x^${i}`;
      }

      if (terms.length > 0 && coeff >= 0) {
        term = '+' + term;
      }
      terms.push(term);
    }

    const equation = `y = ${terms.join('')}`;

    // Generate fitted points
    const minX = Math.min(...points.map(p => p.x));
    const maxX = Math.max(...points.map(p => p.x));
    const fittedPoints = this.generateFittedPoints(
      minX, maxX, 100, (x) => this.evaluatePolynomial(coefficients, x)
    );

    return {
      equation,
      rSquared,
      coefficients,
      fittedPoints,
    };
  }

  /**
   * Exponential fit (y = ae^(bx))
   */
  static exponentialFit(points: GraphPoint[], options: FunctionFittingOptions): FittingResult {
    // Transform to linear: ln(y) = ln(a) + bx
    const transformedPoints = points
      .filter(p => p.y > 0) // Can't take log of negative numbers
      .map(p => ({ x: p.x, y: Math.log(p.y), timestamp: p.timestamp }));

    if (transformedPoints.length < 2) {
      return this.createEmptyResult();
    }

    const linearResult = this.linearFit(transformedPoints, options);
    const b = linearResult.coefficients[0];
    const lnA = linearResult.coefficients[1];
    const a = Math.exp(lnA);

    // Calculate R-squared for original data
    const meanY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    let ssRes = 0, ssTot = 0;

    for (const point of points) {
      if (point.y > 0) {
        const predicted = a * Math.exp(b * point.x);
        ssRes += (point.y - predicted) ** 2;
        ssTot += (point.y - meanY) ** 2;
      }
    }

    const rSquared = ssTot === 0 ? 1 : 1 - (ssRes / ssTot);

    // Generate fitted points
    const minX = Math.min(...points.map(p => p.x));
    const maxX = Math.max(...points.map(p => p.x));
    const fittedPoints = this.generateFittedPoints(
      minX, maxX, 100, (x) => a * Math.exp(b * x)
    );

    return {
      equation: `y = ${a.toFixed(3)}e^(${b.toFixed(3)}x)`,
      rSquared,
      coefficients: [a, b],
      fittedPoints,
    };
  }

  /**
   * Logarithmic fit (y = a*ln(x) + b)
   */
  static logarithmicFit(points: GraphPoint[], options: FunctionFittingOptions): FittingResult {
    // Transform to linear: y = a*ln(x) + b
    const transformedPoints = points
      .filter(p => p.x > 0) // Can't take log of negative numbers
      .map(p => ({ x: Math.log(p.x), y: p.y, timestamp: p.timestamp }));

    if (transformedPoints.length < 2) {
      return this.createEmptyResult();
    }

    const linearResult = this.linearFit(transformedPoints, options);
    const a = linearResult.coefficients[0];
    const b = linearResult.coefficients[1];

    // Calculate R-squared for original data
    const meanY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    let ssRes = 0, ssTot = 0;

    for (const point of points) {
      if (point.x > 0) {
        const predicted = a * Math.log(point.x) + b;
        ssRes += (point.y - predicted) ** 2;
        ssTot += (point.y - meanY) ** 2;
      }
    }

    const rSquared = ssTot === 0 ? 1 : 1 - (ssRes / ssTot);

    // Generate fitted points
    const minX = Math.min(...points.filter(p => p.x > 0).map(p => p.x));
    const maxX = Math.max(...points.map(p => p.x));
    const fittedPoints = this.generateFittedPoints(
      minX, maxX, 100, (x) => a * Math.log(x) + b
    );

    return {
      equation: `y = ${a.toFixed(3)}ln(x) + ${b.toFixed(3)}`,
      rSquared,
      coefficients: [a, b],
      fittedPoints,
    };
  }

  // Helper methods

  /**
   * Generate points along fitted curve
   */
  private static generateFittedPoints(
    minX: number,
    maxX: number,
    numPoints: number,
    func: (x: number) => number
  ): GraphPoint[] {
    const points: GraphPoint[] = [];
    const step = (maxX - minX) / (numPoints - 1);

    for (let i = 0; i < numPoints; i++) {
      const x = minX + i * step;
      const y = func(x);
      
      if (isFinite(y)) {
        points.push({
          x,
          y,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return points;
  }

  /**
   * Evaluate polynomial at given x
   */
  private static evaluatePolynomial(coefficients: number[], x: number): number {
    let result = 0;
    for (let i = 0; i < coefficients.length; i++) {
      result += coefficients[i] * Math.pow(x, i);
    }
    return result;
  }

  /**
   * Gaussian elimination for solving linear systems
   */
  private static gaussianElimination(matrix: number[][], vector: number[]): number[] | null {
    const n = matrix.length;
    const augmented = matrix.map((row, i) => [...row, vector[i]]);

    // Forward elimination
    for (let i = 0; i < n; i++) {
      // Find pivot
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
          maxRow = k;
        }
      }

      // Swap rows
      [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];

      // Check for singular matrix
      if (Math.abs(augmented[i][i]) < 1e-10) {
        return null;
      }

      // Eliminate column
      for (let k = i + 1; k < n; k++) {
        const factor = augmented[k][i] / augmented[i][i];
        for (let j = i; j <= n; j++) {
          augmented[k][j] -= factor * augmented[i][j];
        }
      }
    }

    // Back substitution
    const solution: number[] = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      solution[i] = augmented[i][n];
      for (let j = i + 1; j < n; j++) {
        solution[i] -= augmented[i][j] * solution[j];
      }
      solution[i] /= augmented[i][i];
    }

    return solution;
  }

  /**
   * Create empty result for failed fits
   */
  private static createEmptyResult(): FittingResult {
    return {
      equation: 'No fit available',
      rSquared: 0,
      coefficients: [],
      fittedPoints: [],
    };
  }

  /**
   * Calculate confidence intervals (simplified)
   */
  static calculateConfidenceInterval(
    points: GraphPoint[],
    fittedPoints: GraphPoint[],
    confidence: number = 0.95
  ): { upper: GraphPoint[]; lower: GraphPoint[] } {
    const n = points.length;
    if (n < 3) {
      return { upper: fittedPoints, lower: fittedPoints };
    }

    // Calculate residual standard error
    let sumSquaredResiduals = 0;
    for (let i = 0; i < Math.min(points.length, fittedPoints.length); i++) {
      const residual = points[i].y - fittedPoints[i].y;
      sumSquaredResiduals += residual * residual;
    }

    const standardError = Math.sqrt(sumSquaredResiduals / (n - 2));
    
    // T-value for confidence interval (approximation)
    const alpha = 1 - confidence;
    const tValue = this.getTValue(n - 2, alpha / 2);
    
    const margin = tValue * standardError;

    const upper = fittedPoints.map(point => ({
      ...point,
      y: point.y + margin,
    }));

    const lower = fittedPoints.map(point => ({
      ...point,
      y: point.y - margin,
    }));

    return { upper, lower };
  }

  /**
   * Approximate t-value calculation
   */
  private static getTValue(degreesOfFreedom: number, alpha: number): number {
    // Simplified t-value approximation for common cases
    if (degreesOfFreedom >= 30) {
      // Use normal approximation for large samples
      return alpha <= 0.025 ? 1.96 : 1.645;
    } else if (degreesOfFreedom >= 10) {
      return alpha <= 0.025 ? 2.2 : 1.8;
    } else {
      return alpha <= 0.025 ? 2.5 : 2.0;
    }
  }
}