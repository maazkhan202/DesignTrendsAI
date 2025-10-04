import Papa from 'papaparse';

export interface ProcessedData {
  headers: string[];
  rows: any[];
  types: { [key: string]: 'number' | 'string' | 'date' | 'boolean' };
  summary: {
    totalRows: number;
    totalColumns: number;
    nullValues: number;
    completeness: number;
  };
}

export class DataProcessor {
  static processCSV(csvData: string): ProcessedData {
    const parsed = Papa.parse(csvData, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true
    });

    if (parsed.errors.length > 0) {
      throw new Error(`CSV parsing error: ${parsed.errors[0].message}`);
    }

    const headers = Object.keys(parsed.data[0] || {});
    const rows = parsed.data as any[];
    
    // Detect data types
    const types: { [key: string]: 'number' | 'string' | 'date' | 'boolean' } = {};
    headers.forEach(header => {
      types[header] = this.detectDataType(rows.map(row => row[header]));
    });

    // Calculate summary statistics
    const totalRows = rows.length;
    const totalColumns = headers.length;
    const nullValues = rows.reduce((count, row) => {
      return count + headers.reduce((nullCount, header) => {
        return nullCount + (row[header] == null || row[header] === '' ? 1 : 0);
      }, 0);
    }, 0);
    const completeness = ((totalRows * totalColumns - nullValues) / (totalRows * totalColumns)) * 100;

    return {
      headers,
      rows,
      types,
      summary: {
        totalRows,
        totalColumns,
        nullValues,
        completeness
      }
    };
  }

  static processJSON(jsonData: string): ProcessedData {
    let data: any;
    try {
      data = JSON.parse(jsonData);
    } catch (error) {
      throw new Error('Invalid JSON format');
    }

    if (!Array.isArray(data)) {
      throw new Error('JSON data must be an array of objects');
    }

    if (data.length === 0) {
      throw new Error('JSON data array is empty');
    }

    const headers = Object.keys(data[0]);
    const rows = data;

    // Detect data types
    const types: { [key: string]: 'number' | 'string' | 'date' | 'boolean' } = {};
    headers.forEach(header => {
      types[header] = this.detectDataType(rows.map(row => row[header]));
    });

    // Calculate summary statistics
    const totalRows = rows.length;
    const totalColumns = headers.length;
    const nullValues = rows.reduce((count, row) => {
      return count + headers.reduce((nullCount, header) => {
        return nullCount + (row[header] == null || row[header] === '' ? 1 : 0);
      }, 0);
    }, 0);
    const completeness = ((totalRows * totalColumns - nullValues) / (totalRows * totalColumns)) * 100;

    return {
      headers,
      rows,
      types,
      summary: {
        totalRows,
        totalColumns,
        nullValues,
        completeness
      }
    };
  }

  private static detectDataType(values: any[]): 'number' | 'string' | 'date' | 'boolean' {
    const nonNullValues = values.filter(v => v != null && v !== '');
    if (nonNullValues.length === 0) return 'string';

    // Check if boolean
    const booleanCount = nonNullValues.filter(v => 
      typeof v === 'boolean' || v === 'true' || v === 'false' || v === 0 || v === 1
    ).length;
    if (booleanCount / nonNullValues.length > 0.8) return 'boolean';

    // Check if number
    const numberCount = nonNullValues.filter(v => 
      typeof v === 'number' || !isNaN(parseFloat(v))
    ).length;
    if (numberCount / nonNullValues.length > 0.8) return 'number';

    // Check if date
    const dateCount = nonNullValues.filter(v => {
      const date = new Date(v);
      return !isNaN(date.getTime()) && typeof v === 'string' && v.length > 6;
    }).length;
    if (dateCount / nonNullValues.length > 0.8) return 'date';

    return 'string';
  }

  static extractColorValues(data: ProcessedData): string[] {
    const colorPatterns = [
      /#[0-9A-Fa-f]{6}/g, // Hex colors
      /#[0-9A-Fa-f]{3}/g,  // Short hex colors
      /rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/g, // RGB colors
      /hsl\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*\)/g // HSL colors
    ];

    const colors: Set<string> = new Set();
    
    data.rows.forEach(row => {
      Object.values(row).forEach(value => {
        if (typeof value === 'string') {
          colorPatterns.forEach(pattern => {
            const matches = value.match(pattern);
            if (matches) {
              matches.forEach(match => colors.add(match));
            }
          });
        }
      });
    });

    return Array.from(colors);
  }
}
