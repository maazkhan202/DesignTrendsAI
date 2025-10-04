import { ProcessedData } from './dataProcessor';

export interface TrendAnalysis {
  field: string;
  trendType: 'increasing' | 'decreasing' | 'seasonal' | 'stable';
  strength: number;
  data: { period: string; value: number }[];
  confidence: number;
}

export interface AnomalyDetection {
  field: string;
  anomalies: { index: number; value: any; severity: 'low' | 'medium' | 'high' }[];
  threshold: number;
}

export interface DistributionAnalysis {
  field: string;
  categories: { label: string; count: number; percentage: number }[];
  diversity: number;
}

export class StatisticalAnalysis {
  static detectTrends(data: ProcessedData, timeframe: '7D' | '30D' | '90D' = '7D'): TrendAnalysis[] {
    const trends: TrendAnalysis[] = [];
    
    // Find numeric fields for trend analysis
    const numericFields = Object.keys(data.types).filter(field => data.types[field] === 'number');
    
    numericFields.forEach(field => {
      const values = data.rows.map(row => parseFloat(row[field])).filter(v => !isNaN(v));
      
      if (values.length < 3) return; // Need at least 3 points for trend analysis
      
      const trendData = this.calculateTrend(values, field, timeframe);
      if (trendData.confidence > 0.6) { // Only include confident trends
        trends.push(trendData);
      }
    });

    return trends.sort((a, b) => b.confidence - a.confidence);
  }

  private static calculateTrend(values: number[], field: string, timeframe: string): TrendAnalysis {
    const n = values.length;
    const xValues = Array.from({ length: n }, (_, i) => i);
    
    // Linear regression
    const xMean = xValues.reduce((a, b) => a + b, 0) / n;
    const yMean = values.reduce((a, b) => a + b, 0) / n;
    
    const numerator = xValues.reduce((sum, x, i) => sum + (x - xMean) * (values[i] - yMean), 0);
    const denominator = xValues.reduce((sum, x) => sum + Math.pow(x - xMean, 2), 0);
    
    const slope = numerator / denominator;
    const rSquared = this.calculateRSquared(values, xValues, slope, yMean, xMean);
    
    // Determine trend type
    let trendType: 'increasing' | 'decreasing' | 'seasonal' | 'stable';
    const slopeThreshold = Math.abs(yMean) * 0.05; // 5% threshold
    
    if (Math.abs(slope) < slopeThreshold) {
      trendType = 'stable';
    } else if (slope > 0) {
      trendType = 'increasing';
    } else {
      trendType = 'decreasing';
    }
    
    // Check for seasonality
    const seasonality = this.detectSeasonality(values);
    if (seasonality > 0.7) {
      trendType = 'seasonal';
    }
    
    // Create trend data points
    const data = values.map((value, index) => ({
      period: this.getPeriodLabel(index, timeframe),
      value: value
    }));
    
    return {
      field,
      trendType,
      strength: Math.abs(slope),
      data,
      confidence: rSquared
    };
  }

  private static calculateRSquared(yValues: number[], xValues: number[], slope: number, yMean: number, xMean: number): number {
    const totalSumSquares = yValues.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
    const residualSumSquares = yValues.reduce((sum, y, i) => {
      const predicted = yMean + slope * (xValues[i] - xMean);
      return sum + Math.pow(y - predicted, 2);
    }, 0);
    
    return 1 - (residualSumSquares / totalSumSquares);
  }

  private static detectSeasonality(values: number[]): number {
    // Simple autocorrelation check for seasonality
    const periods = [7, 30]; // Weekly and monthly patterns
    let maxCorrelation = 0;
    
    periods.forEach(period => {
      if (values.length > period * 2) {
        const correlation = this.autocorrelation(values, period);
        maxCorrelation = Math.max(maxCorrelation, Math.abs(correlation));
      }
    });
    
    return maxCorrelation;
  }

  private static autocorrelation(values: number[], lag: number): number {
    if (values.length <= lag) return 0;
    
    const n = values.length - lag;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < n; i++) {
      numerator += (values[i] - mean) * (values[i + lag] - mean);
    }
    
    for (let i = 0; i < values.length; i++) {
      denominator += Math.pow(values[i] - mean, 2);
    }
    
    return numerator / denominator;
  }

  private static getPeriodLabel(index: number, timeframe: string): string {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    switch (timeframe) {
      case '7D':
        return days[index % 7];
      case '30D':
        return `Day ${index + 1}`;
      case '90D':
        return `Week ${Math.floor(index / 7) + 1}`;
      default:
        return `Period ${index + 1}`;
    }
  }

  static detectAnomalies(data: ProcessedData): AnomalyDetection[] {
    const anomalies: AnomalyDetection[] = [];
    
    // Analyze numeric fields for anomalies
    const numericFields = Object.keys(data.types).filter(field => data.types[field] === 'number');
    
    numericFields.forEach(field => {
      const values = data.rows.map(row => parseFloat(row[field])).filter(v => !isNaN(v));
      
      if (values.length < 10) return; // Need sufficient data for anomaly detection
      
      const fieldAnomalies = this.detectOutliers(values, field);
      if (fieldAnomalies.anomalies.length > 0) {
        anomalies.push(fieldAnomalies);
      }
    });
    
    return anomalies;
  }

  private static detectOutliers(values: number[], field: string): AnomalyDetection {
    const sortedValues = [...values].sort((a, b) => a - b);
    const q1Index = Math.floor(sortedValues.length * 0.25);
    const q3Index = Math.floor(sortedValues.length * 0.75);
    
    const q1 = sortedValues[q1Index];
    const q3 = sortedValues[q3Index];
    const iqr = q3 - q1;
    
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    const anomalies: { index: number; value: any; severity: 'low' | 'medium' | 'high' }[] = [];
    
    values.forEach((value, index) => {
      if (value < lowerBound || value > upperBound) {
        const distance = Math.min(Math.abs(value - lowerBound), Math.abs(value - upperBound));
        const severity = distance > iqr * 2 ? 'high' : distance > iqr ? 'medium' : 'low';
        
        anomalies.push({
          index,
          value,
          severity
        });
      }
    });
    
    return {
      field,
      anomalies,
      threshold: iqr * 1.5
    };
  }

  static analyzeDistribution(data: ProcessedData): DistributionAnalysis[] {
    const distributions: DistributionAnalysis[] = [];
    
    // Analyze categorical fields
    const categoricalFields = Object.keys(data.types).filter(field => 
      data.types[field] === 'string' || data.types[field] === 'boolean'
    );
    
    categoricalFields.forEach(field => {
      const values = data.rows.map(row => row[field]).filter(v => v != null && v !== '');
      
      if (values.length === 0) return;
      
      const counts: { [key: string]: number } = {};
      values.forEach(value => {
        const key = String(value);
        counts[key] = (counts[key] || 0) + 1;
      });
      
      const total = values.length;
      const categories = Object.entries(counts)
        .map(([label, count]) => ({
          label,
          count,
          percentage: Math.round((count / total) * 100 * 100) / 100
        }))
        .sort((a, b) => b.count - a.count);
      
      // Calculate diversity (Shannon entropy)
      const diversity = categories.reduce((entropy, cat) => {
        const p = cat.count / total;
        return entropy - (p * Math.log2(p));
      }, 0);
      
      distributions.push({
        field,
        categories,
        diversity
      });
    });
    
    return distributions;
  }

  static generateInsights(
    data: ProcessedData,
    trends: TrendAnalysis[],
    anomalies: AnomalyDetection[],
    distributions: DistributionAnalysis[]
  ): Array<{
    type: 'trend' | 'anomaly' | 'distribution' | 'quality';
    title: string;
    description: string;
    confidence: number;
    impact: 'high' | 'medium' | 'low';
    metadata: any;
  }> {
    const insights: Array<{
      type: 'trend' | 'anomaly' | 'distribution' | 'quality';
      title: string;
      description: string;
      confidence: number;
      impact: 'high' | 'medium' | 'low';
      metadata: any;
    }> = [];

    // Trend insights
    trends.slice(0, 3).forEach(trend => {
      const changePercent = Math.round(trend.strength * 100);
      const direction = trend.trendType === 'increasing' ? 'increased' : 'decreased';
      
      insights.push({
        type: 'trend',
        title: `${trend.trendType === 'increasing' ? 'Rising' : 'Declining'} ${trend.field}`,
        description: `${trend.field} has ${direction} with ${changePercent}% change trend detected.`,
        confidence: Math.round(trend.confidence * 100),
        impact: trend.confidence > 0.8 ? 'high' : trend.confidence > 0.6 ? 'medium' : 'low',
        metadata: { field: trend.field, trendType: trend.trendType, strength: trend.strength }
      });
    });

    // Anomaly insights
    anomalies.forEach(anomaly => {
      const highSeverityCount = anomaly.anomalies.filter(a => a.severity === 'high').length;
      
      if (highSeverityCount > 0) {
        insights.push({
          type: 'anomaly',
          title: 'Data Quality Alert',
          description: `${highSeverityCount} high-severity outliers detected in ${anomaly.field}. Consider reviewing data sources.`,
          confidence: 90,
          impact: 'high',
          metadata: { field: anomaly.field, anomalyCount: highSeverityCount }
        });
      }
    });

    // Distribution insights
    distributions.slice(0, 2).forEach(dist => {
      if (dist.categories.length > 0) {
        const topCategory = dist.categories[0];
        
        insights.push({
          type: 'distribution',
          title: `${topCategory.label} Dominance`,
          description: `${topCategory.label} accounts for ${topCategory.percentage}% of ${dist.field} distribution.`,
          confidence: 85,
          impact: topCategory.percentage > 50 ? 'high' : 'medium',
          metadata: { field: dist.field, topCategory: topCategory.label, percentage: topCategory.percentage }
        });
      }
    });

    // Data quality insights
    if (data.summary.completeness < 90) {
      insights.push({
        type: 'quality',
        title: 'Data Completeness Issue',
        description: `Dataset is ${Math.round(data.summary.completeness)}% complete with ${data.summary.nullValues} missing values.`,
        confidence: 95,
        impact: data.summary.completeness < 70 ? 'high' : 'medium',
        metadata: { completeness: data.summary.completeness, nullValues: data.summary.nullValues }
      });
    }

    return insights.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
  }
}
