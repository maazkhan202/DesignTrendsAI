import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dataset } from "@shared/schema";
import { Download, FileText, Code, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ExportSectionProps {
  dataset: Dataset;
}

export default function ExportSection({ dataset }: ExportSectionProps) {
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);
  const { toast } = useToast();

  const exportMutation = useMutation({
    mutationFn: async ({ format }: { format: string }) => {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          datasetId: dataset.id,
          format
        }),
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Get filename from headers
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition?.match(/filename="([^"]+)"/)?.[1] || `export.${format}`;

      // Create download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return { filename };
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Export successful",
        description: `${data.filename} has been downloaded.`,
      });
      setExportingFormat(null);
    },
    onError: (error: any) => {
      toast({
        title: "Export failed",
        description: error.message || "Failed to export data.",
        variant: "destructive",
      });
      setExportingFormat(null);
    },
  });

  const handleExport = (format: string) => {
    setExportingFormat(format);
    exportMutation.mutate({ format });
  };

  const exportOptions = [
    {
      format: 'csv',
      label: 'CSV Data',
      icon: FileText,
      color: 'text-chart-2',
      description: 'Raw data in CSV format'
    },
    {
      format: 'json',
      label: 'JSON Report',
      icon: Code,
      color: 'text-chart-3',
      description: 'Complete analysis with insights'
    }
  ];

  return (
    <div className="bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 rounded-xl border border-border p-6">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <Download className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold mb-1">Export Your Insights</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Download your analyzed data and insights in various formats
          </p>
          <div className="flex gap-2 flex-wrap">
            {exportOptions.map((option) => {
              const Icon = option.icon;
              const isExporting = exportingFormat === option.format;
              
              return (
                <Button
                  key={option.format}
                  variant="outline"
                  className="bg-card border-border hover:bg-muted"
                  disabled={exportMutation.isPending}
                  onClick={() => handleExport(option.format)}
                  data-testid={`button-export-${option.format}`}
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  ) : (
                    <Icon className={`w-4 h-4 mr-1.5 ${option.color}`} />
                  )}
                  {option.label}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
