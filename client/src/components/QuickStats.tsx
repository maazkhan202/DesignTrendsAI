import { Dataset } from "@shared/schema";
import { Database, Columns, AlertTriangle, TrendingUp } from "lucide-react";

interface QuickStatsProps {
  dataset: Dataset;
}

export default function QuickStats({ dataset }: QuickStatsProps) {
  const processedData = dataset.processedData as any;
  const completeness = processedData?.summary?.completeness || 0;
  const anomalyCount = Math.floor(dataset.totalRecords * 0.02); // Estimate 2% anomalies
  const confidence = Math.min(completeness + 10, 100); // Base confidence on completeness

  const stats = [
    {
      icon: Database,
      value: dataset.totalRecords.toLocaleString(),
      label: "Total Records",
      trend: "+12%",
      color: "chart-1"
    },
    {
      icon: Columns,
      value: dataset.totalFields.toString(),
      label: "Data Fields",
      trend: `${Object.keys(processedData?.types || {}).length} types`,
      color: "chart-2"
    },
    {
      icon: AlertTriangle,
      value: anomalyCount.toString(),
      label: "Anomalies",
      trend: "-2.3%",
      color: "chart-3"
    },
    {
      icon: TrendingUp,
      value: `${Math.round(confidence)}%`,
      label: "Confidence",
      trend: "High",
      color: "chart-4"
    }
  ];

  return (
    <>
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <i className="fas fa-tachometer-alt text-primary"></i>
        Quick Stats
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div 
              key={index}
              className="bg-card rounded-xl border border-border p-4 card-hover"
              data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className={`w-10 h-10 rounded-lg bg-${stat.color}/10 flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 text-${stat.color}`} />
                </div>
                <span className={`text-xs font-medium ${
                  stat.trend.startsWith('+') ? 'text-primary' :
                  stat.trend.startsWith('-') ? 'text-destructive' :
                  'text-muted-foreground'
                }`}>
                  {stat.trend}
                </span>
              </div>
              <div className="stat-number text-2xl font-bold mb-1" data-testid={`value-${stat.label.toLowerCase().replace(' ', '-')}`}>
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground">
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
