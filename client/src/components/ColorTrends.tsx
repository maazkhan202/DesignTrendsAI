import { Dataset } from "@shared/schema";
import { Palette } from "lucide-react";
import { extractColorsFromData } from "@/lib/dataUtils";

interface ColorTrendsProps {
  dataset: Dataset;
}

export default function ColorTrends({ dataset }: ColorTrendsProps) {
  const processedData = dataset.processedData as any;
  const colorData = extractColorsFromData(processedData);

  const gradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  ];

  const colorTrends = colorData.slice(0, 4).map((color, index) => ({
    gradient: gradients[index] || gradients[0],
    percentage: Math.max(24 - (index * 3), 10), // Decreasing percentages
    colors: color.colors || []
  }));

  const topPalette = {
    name: "Designer's Choice",
    colors: ['#667eea', '#764ba2', '#f093fb']
  };

  return (
    <>
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Palette className="w-5 h-5 text-chart-3" />
        Color Trends
      </h3>
      
      <div className="bg-card rounded-xl border border-border p-4">
        {colorTrends.length > 0 ? (
          <>
            <div className="grid grid-cols-4 gap-3 mb-4">
              {colorTrends.map((trend, index) => (
                <div 
                  key={index}
                  className="aspect-square rounded-lg relative overflow-hidden card-hover"
                  style={{ background: trend.gradient }}
                  data-testid={`color-trend-${index}`}
                >
                  <div className="absolute inset-0 flex items-end p-2">
                    <div className="bg-black/50 backdrop-blur-sm rounded px-2 py-1">
                      <span className="text-white text-xs font-medium" data-testid={`text-color-percentage-${index}`}>
                        {trend.percentage}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">Top Performing Palette</p>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1">
                  {topPalette.colors.map((color, index) => (
                    <div 
                      key={index}
                      className="w-6 h-6 rounded-full border-2 border-card"
                      style={{ backgroundColor: color }}
                    ></div>
                  ))}
                </div>
                <span className="text-sm font-medium" data-testid="text-palette-name">
                  {topPalette.name}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <Palette className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h4 className="font-semibold text-sm mb-2">No Color Data Found</h4>
            <p className="text-xs text-muted-foreground">
              Upload data containing color values to see color trend analysis
            </p>
          </div>
        )}
      </div>
    </>
  );
}
