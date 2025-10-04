import { Dataset } from "@shared/schema";
import { PieChart } from "lucide-react";

interface DistributionChartProps {
  dataset: Dataset;
}

export default function DistributionChart({ dataset }: DistributionChartProps) {
  const processedData = dataset.processedData as any;
  const headers = processedData?.headers || [];
  const rows = processedData?.rows || [];

  // Generate distribution data from the first categorical field
  const categoricalFields = headers.filter((header: string) => {
    const fieldType = processedData?.types?.[header];
    return fieldType === 'string' || fieldType === 'boolean';
  });

  const getDistributionData = () => {
    if (categoricalFields.length === 0 || rows.length === 0) {
      return [];
    }

    const field = categoricalFields[0];
    const values = rows.map((row: any) => row[field]).filter((v: any) => v != null && v !== '');
    
    const counts: { [key: string]: number } = {};
    values.forEach((value: any) => {
      const key = String(value);
      counts[key] = (counts[key] || 0) + 1;
    });

    const total = values.length;
    return Object.entries(counts)
      .map(([label, count]) => ({
        label: label.length > 20 ? label.substring(0, 20) + '...' : label,
        count,
        percentage: Math.round((count / total) * 100 * 100) / 100
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4); // Top 4 categories
  };

  const distributionData = getDistributionData();
  const colors = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))'
  ];

  return (
    <>
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <PieChart className="w-5 h-5 text-secondary" />
        Distribution
      </h3>
      
      <div className="bg-card rounded-xl border border-border p-4">
        {distributionData.length > 0 ? (
          <div className="space-y-3">
            {distributionData.map((item, index) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: colors[index] }}
                    ></div>
                    <span className="font-medium" data-testid={`text-category-${index}`}>
                      {item.label}
                    </span>
                  </div>
                  <span className="font-semibold stat-number" data-testid={`text-percentage-${index}`}>
                    {item.percentage}%
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${item.percentage}%`,
                      backgroundColor: colors[index]
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <PieChart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h4 className="font-semibold text-sm mb-2">No Distribution Data</h4>
            <p className="text-xs text-muted-foreground">
              Upload data with categorical fields to see distribution analysis
            </p>
          </div>
        )}
      </div>
    </>
  );
}
