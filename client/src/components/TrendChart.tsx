import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { Trend } from "@shared/schema";
import { BarChart3 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

interface TrendChartProps {
  datasetId: string;
}

export default function TrendChart({ datasetId }: TrendChartProps) {
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | '90D'>('7D');
  
  const { data: trends, isLoading } = useQuery<Trend[]>({
    queryKey: ['/api/datasets', datasetId, 'trends'],
    enabled: !!datasetId
  });

  const mainTrend = trends?.[0];
  const chartData = mainTrend?.data as { period: string; value: number }[] || [];

  const maxValue = Math.max(...chartData.map(d => d.value));
  const averageValue = chartData.reduce((sum, d) => sum + d.value, 0) / chartData.length;
  
  const growth = chartData.length > 1 
    ? ((chartData[chartData.length - 1].value - chartData[0].value) / chartData[0].value * 100)
    : 0;

  const timeframeButtons = [
    { key: '7D' as const, label: '7D' },
    { key: '30D' as const, label: '30D' },
    { key: '90D' as const, label: '90D' }
  ];

  if (isLoading) {
    return (
      <>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Trend Analysis
          </h3>
          <Skeleton className="h-8 w-32 rounded-lg" />
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <Skeleton className="h-40 w-full mb-4" />
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div>
              <Skeleton className="h-3 w-24 mb-1" />
              <Skeleton className="h-6 w-16" />
            </div>
            <div className="text-right">
              <Skeleton className="h-3 w-20 mb-1" />
              <Skeleton className="h-6 w-12" />
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Trend Analysis
        </h3>
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          {timeframeButtons.map((btn) => (
            <Button
              key={btn.key}
              variant={timeframe === btn.key ? "secondary" : "ghost"}
              size="sm"
              className="px-3 py-1.5 text-xs font-medium"
              onClick={() => setTimeframe(btn.key)}
              data-testid={`button-timeframe-${btn.key}`}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="bg-card rounded-xl border border-border p-4">
        {chartData.length > 0 ? (
          <>
            <div className="mb-4 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <XAxis 
                    dataKey="period" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis hide />
                  <Bar 
                    dataKey="value" 
                    radius={[4, 4, 0, 0]}
                    className="chart-bar"
                  >
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill="hsl(var(--primary))"
                        fillOpacity={0.8}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Average Daily Value</div>
                <div className="text-xl font-bold stat-number" data-testid="text-average-value">
                  {Math.round(averageValue).toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground mb-1">Period Growth</div>
                <div className={`text-xl font-bold stat-number ${growth >= 0 ? 'text-primary' : 'text-destructive'}`} data-testid="text-growth">
                  {growth >= 0 ? '+' : ''}{Math.round(growth)}%
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h4 className="font-semibold text-sm mb-2">No Trend Data</h4>
            <p className="text-xs text-muted-foreground">
              Upload time-series data to see trend analysis
            </p>
          </div>
        )}
      </div>
    </>
  );
}
