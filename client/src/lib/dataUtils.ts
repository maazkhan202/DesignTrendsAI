export interface ColorData {
  colors: string[];
  dominantColor: string;
  palette: string[];
}

export function extractColorsFromData(processedData: any): ColorData[] {
  if (!processedData || !processedData.rows) {
    return [];
  }

  const colorPatterns = [
    /#[0-9A-Fa-f]{6}/g, // Hex colors
    /#[0-9A-Fa-f]{3}/g,  // Short hex colors
    /rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/g, // RGB colors
    /hsl\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*\)/g // HSL colors
  ];

  const allColors: Set<string> = new Set();
  
  // Extract colors from all string fields
  processedData.rows.forEach((row: any) => {
    Object.values(row).forEach(value => {
      if (typeof value === 'string') {
        colorPatterns.forEach(pattern => {
          const matches = value.match(pattern);
          if (matches) {
            matches.forEach(match => allColors.add(match));
          }
        });
      }
    });
  });

  const colors = Array.from(allColors);
  
  if (colors.length === 0) {
    return [];
  }

  // Group colors and create color data objects
  const colorGroups = groupSimilarColors(colors);
  
  return colorGroups.map(group => ({
    colors: group,
    dominantColor: group[0], // Most frequent color in group
    palette: generatePalette(group[0])
  }));
}

function groupSimilarColors(colors: string[]): string[][] {
  // Simple color grouping - in a real implementation, you'd use color distance algorithms
  const groups: string[][] = [];
  const used = new Set<string>();
  
  colors.forEach(color => {
    if (!used.has(color)) {
      const group = [color];
      used.add(color);
      
      // Find similar colors (simplified logic)
      colors.forEach(otherColor => {
        if (!used.has(otherColor) && areSimilarColors(color, otherColor)) {
          group.push(otherColor);
          used.add(otherColor);
        }
      });
      
      groups.push(group);
    }
  });
  
  return groups.slice(0, 4); // Return top 4 color groups
}

function areSimilarColors(color1: string, color2: string): boolean {
  // Simplified color similarity check
  // In a real implementation, you'd convert to LAB color space and calculate distance
  const hex1 = color1.replace('#', '');
  const hex2 = color2.replace('#', '');
  
  if (hex1.length === 3 && hex2.length === 3) {
    // Similar if first character matches (very simplified)
    return hex1[0] === hex2[0];
  }
  
  if (hex1.length === 6 && hex2.length === 6) {
    // Similar if first two characters match (very simplified)
    return hex1.substring(0, 2) === hex2.substring(0, 2);
  }
  
  return false;
}

function generatePalette(baseColor: string): string[] {
  // Generate a palette based on the base color
  // This is simplified - real implementations would use color theory
  const palette = [baseColor];
  
  // Add some variations (simplified)
  if (baseColor.startsWith('#')) {
    const hex = baseColor.substring(1);
    if (hex.length === 6) {
      // Generate lighter and darker variants
      palette.push(lightenColor(baseColor, 20));
      palette.push(darkenColor(baseColor, 20));
    }
  }
  
  return palette.slice(0, 3);
}

function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.substring(1), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

function darkenColor(hex: string, percent: number): string {
  const num = parseInt(hex.substring(1), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) - amt;
  const G = (num >> 8 & 0x00FF) - amt;
  const B = (num & 0x0000FF) - amt;
  return '#' + (0x1000000 + (R > 255 ? 255 : R < 0 ? 0 : R) * 0x10000 +
    (G > 255 ? 255 : G < 0 ? 0 : G) * 0x100 +
    (B > 255 ? 255 : B < 0 ? 0 : B)).toString(16).slice(1);
}

export function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

export function calculateStatistics(values: number[]) {
  if (values.length === 0) return null;
  
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];
  
  const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
  const standardDeviation = Math.sqrt(variance);
  
  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean,
    median,
    standardDeviation,
    count: values.length
  };
}
