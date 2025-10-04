import { useQuery } from "@tanstack/react-query";
import { Insight } from "@shared/schema";
import { Lightbulb, TrendingUp, Palette, AlertTriangle, CheckCircle, Info, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface KeyInsightsProps {
  insights: Insight[];
  isLoading: boolean;
  datasetId?: string;
}

export default function KeyInsights({ insights, isLoading, datasetId }: KeyInsightsProps) {
  const { data: datasetInsights } = useQuery<Insight[]>({
    queryKey: ['/api/datasets', datasetId, 'insights'],
    enabled: !!datasetId
  });

  const displayInsights = datasetInsights || insights;

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend':
        return TrendingUp;
      case 'anomaly':
        return AlertTriangle;
      case 'distribution':
        return Palette;
      default:
        return Info;
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high':
        return CheckCircle;
      case 'medium':
        return Info;
      case 'low':
        return Info;
      default:
        return Info;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'text-primary';
      case 'medium':
        return 'text-secondary';
      case 'low':
        return 'text-accent';
      default:
        return 'text-muted-foreground';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'just now';
    if (hours === 1) return '1 hour ago';
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  if (isLoading) {
    return (
      <>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-accent" />
            Key Insights
          </h3>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start gap-3">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-accent" />
          Key Insights
        </h3>
        <button 
          className="text-sm text-primary font-medium"
          data-testid="button-view-all-insights"
        >
          View All
        </button>
      </div>
      
      <div className="space-y-3">
        {displayInsights.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-8 text-center">
            <Lightbulb className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h4 className="font-semibold text-sm mb-2">No Insights Yet</h4>
            <p className="text-xs text-muted-foreground">
              Upload data to generate insights automatically
            </p>
          </div>
        ) : (
          displayInsights.slice(0, 3).map((insight) => {
            const InsightIcon = getInsightIcon(insight.type);
            const ImpactIcon = getImpactIcon(insight.impact);
            const impactColor = getImpactColor(insight.impact);
            
            return (
              <div 
                key={insight.id} 
                className="bg-card rounded-xl border border-border p-4 card-hover"
                data-testid={`insight-${insight.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <InsightIcon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm mb-1" data-testid="text-insight-title">
                      {insight.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2" data-testid="text-insight-description">
                      {insight.description}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-xs font-medium ${impactColor}`}>
                        <ImpactIcon className="w-3 h-3" />
                        {insight.impact.charAt(0).toUpperCase() + insight.impact.slice(1)} Impact
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatTimeAgo(new Date(insight.createdAt))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
