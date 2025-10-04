import { Dataset } from "@shared/schema";
import { Clock, Upload, Lightbulb, BarChart3 } from "lucide-react";

interface TimelineProps {
  datasets: Dataset[];
}

export default function Timeline({ datasets }: TimelineProps) {
  const generateTimelineEvents = (datasets: Dataset[]) => {
    const events = [];
    
    // Add dataset uploads
    datasets.slice(0, 3).forEach((dataset, index) => {
      const timeDiff = index * 3; // Stagger events by 3 hours
      events.push({
        id: `upload-${dataset.id}`,
        type: 'upload',
        title: 'Data Upload Complete',
        description: `${dataset.fileName} • ${dataset.totalRecords.toLocaleString()} rows processed`,
        time: `${timeDiff + 2} hours ago`,
        icon: Upload
      });

      // Add analysis events
      events.push({
        id: `analysis-${dataset.id}`,
        type: 'analysis',
        title: 'Analysis Complete',
        description: 'Trend analysis finished with high confidence',
        time: `${timeDiff + 5} hours ago`,
        icon: BarChart3
      });

      // Add insight events
      if (index === 0) {
        events.push({
          id: `insight-${dataset.id}`,
          type: 'insight',
          title: 'New Insight Discovered',
          description: 'Rising engagement pattern detected',
          time: `${timeDiff + 5} hours ago`,
          icon: Lightbulb
        });
      }
    });

    return events.sort((a, b) => {
      const timeA = parseInt(a.time.split(' ')[0]);
      const timeB = parseInt(b.time.split(' ')[0]);
      return timeA - timeB;
    });
  };

  const timelineEvents = generateTimelineEvents(datasets);

  const getIconColor = (type: string) => {
    switch (type) {
      case 'upload':
        return 'text-primary bg-primary/10';
      case 'insight':
        return 'text-secondary bg-secondary/10';
      case 'analysis':
        return 'text-accent bg-accent/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  return (
    <>
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-chart-4" />
        Recent Activity
      </h3>
      
      <div className="space-y-3">
        {timelineEvents.length > 0 ? (
          timelineEvents.map((event, index) => {
            const Icon = event.icon;
            const isLast = index === timelineEvents.length - 1;
            
            return (
              <div key={event.id} className="flex gap-3 card-hover">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getIconColor(event.type)}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  {!isLast && <div className="w-0.5 h-full bg-border mt-2"></div>}
                </div>
                <div className={isLast ? 'flex-1' : 'flex-1 pb-6'}>
                  <div className="bg-card rounded-xl border border-border p-4">
                    <h4 className="font-semibold text-sm mb-1" data-testid={`text-event-title-${index}`}>
                      {event.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2" data-testid={`text-event-description-${index}`}>
                      {event.description}
                    </p>
                    <span className="text-xs text-muted-foreground" data-testid={`text-event-time-${index}`}>
                      {event.time}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h4 className="font-semibold text-sm mb-2">No Activity Yet</h4>
            <p className="text-xs text-muted-foreground">
              Upload your first dataset to start tracking activity
            </p>
          </div>
        )}
      </div>
    </>
  );
}
