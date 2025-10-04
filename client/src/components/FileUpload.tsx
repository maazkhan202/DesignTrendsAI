import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dataset } from "@shared/schema";
import { CloudUpload, FileText, Code, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FileUploadProps {
  onFileUploaded: (dataset: Dataset) => void;
}

export default function FileUpload({ onFileUploaded }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await apiRequest('POST', '/api/upload', formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload successful",
        description: `${data.dataset.name} has been processed and analyzed.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/datasets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/insights'] });
      onFileUploaded(data.dataset);
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to process the file.",
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  }, [uploadMutation]);

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json']
    },
    multiple: false,
    noClick: true,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
    onDropAccepted: () => setIsDragOver(false),
    onDropRejected: () => setIsDragOver(false),
  });

  return (
    <div 
      {...getRootProps()} 
      className={`bg-card rounded-xl border border-border shadow-sm p-6 upload-zone transition-all ${
        isDragOver ? 'drag-over' : ''
      } ${uploadMutation.isPending ? 'opacity-50 pointer-events-none' : ''}`}
      data-testid="upload-zone"
    >
      <input {...getInputProps()} data-testid="input-file" />
      
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          {uploadMutation.isPending ? (
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          ) : (
            <CloudUpload className="w-8 h-8 text-primary" />
          )}
        </div>
        
        <h3 className="font-semibold text-lg mb-2">
          {uploadMutation.isPending ? 'Processing...' : 'Upload Your Data'}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-4">
          {uploadMutation.isPending 
            ? 'Analyzing your data and generating insights...' 
            : 'Drop CSV or JSON files here, or tap to browse'
          }
        </p>
        
        <div className="flex gap-2 justify-center flex-wrap mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-xs font-medium">
            <FileText className="w-3 h-3 text-chart-2" />
            CSV
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-xs font-medium">
            <Code className="w-3 h-3 text-chart-3" />
            JSON
          </span>
        </div>
        
        <Button 
          onClick={open}
          disabled={uploadMutation.isPending}
          className="mt-4"
          data-testid="button-choose-file"
        >
          {uploadMutation.isPending ? 'Processing...' : 'Choose File'}
        </Button>
      </div>
    </div>
  );
}
