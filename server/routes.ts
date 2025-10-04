import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { DataProcessor } from "./utils/dataProcessor";
import { StatisticalAnalysis } from "./utils/statisticalAnalysis";
import { insertDatasetSchema } from "@shared/schema";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.mimetype === 'application/json') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and JSON files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload and process data file
  app.post("/api/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileContent = req.file.buffer.toString('utf8');
      const fileName = req.file.originalname;
      const fileType = req.file.mimetype === 'text/csv' ? 'csv' : 'json';

      // Process the file
      let processedData;
      try {
        if (fileType === 'csv') {
          processedData = DataProcessor.processCSV(fileContent);
        } else {
          processedData = DataProcessor.processJSON(fileContent);
        }
      } catch (error: any) {
        return res.status(400).json({ message: `File processing error: ${error.message}` });
      }

      // Create dataset
      const datasetData = {
        name: fileName.split('.')[0],
        fileName,
        fileType,
        rawData: fileContent,
        processedData,
        totalRecords: processedData.summary.totalRows,
        totalFields: processedData.summary.totalColumns,
      };

      const dataset = await storage.createDataset(datasetData);

      // Perform statistical analysis
      const trends = StatisticalAnalysis.detectTrends(processedData);
      const anomalies = StatisticalAnalysis.detectAnomalies(processedData);
      const distributions = StatisticalAnalysis.analyzeDistribution(processedData);
      const insights = StatisticalAnalysis.generateInsights(processedData, trends, anomalies, distributions);

      // Save trends
      for (const trend of trends.slice(0, 5)) {
        await storage.createTrend({
          datasetId: dataset.id,
          field: trend.field,
          trendType: trend.trendType,
          strength: trend.strength.toString(),
          data: trend.data,
          timeframe: '7D'
        });
      }

      // Save insights
      for (const insight of insights) {
        await storage.createInsight({
          datasetId: dataset.id,
          type: insight.type,
          title: insight.title,
          description: insight.description,
          confidence: insight.confidence.toString(),
          impact: insight.impact,
          metadata: insight.metadata
        });
      }

      res.json({
        dataset,
        analysis: {
          trends: trends.slice(0, 5),
          anomalies: anomalies.slice(0, 3),
          distributions: distributions.slice(0, 5),
          insights
        }
      });

    } catch (error: any) {
      console.error('Upload error:', error);
      res.status(500).json({ message: error.message || "File upload failed" });
    }
  });

  // Get all datasets
  app.get("/api/datasets", async (req, res) => {
    try {
      const datasets = await storage.getAllDatasets();
      res.json(datasets);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get dataset by ID
  app.get("/api/datasets/:id", async (req, res) => {
    try {
      const dataset = await storage.getDataset(req.params.id);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }
      res.json(dataset);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get insights for a dataset
  app.get("/api/datasets/:id/insights", async (req, res) => {
    try {
      const insights = await storage.getInsightsByDataset(req.params.id);
      res.json(insights);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get trends for a dataset
  app.get("/api/datasets/:id/trends", async (req, res) => {
    try {
      const trends = await storage.getTrendsByDataset(req.params.id);
      res.json(trends);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get all insights (for dashboard)
  app.get("/api/insights", async (req, res) => {
    try {
      const insights = await storage.getAllInsights();
      res.json(insights.slice(0, 10)); // Latest 10 insights
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delete dataset
  app.delete("/api/datasets/:id", async (req, res) => {
    try {
      await storage.deleteDataset(req.params.id);
      res.json({ message: "Dataset deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Export data
  app.post("/api/export", async (req, res) => {
    try {
      const { datasetId, format } = req.body;
      
      if (!datasetId || !format) {
        return res.status(400).json({ message: "Dataset ID and format are required" });
      }

      const dataset = await storage.getDataset(datasetId);
      if (!dataset) {
        return res.status(404).json({ message: "Dataset not found" });
      }

      const insights = await storage.getInsightsByDataset(datasetId);
      const trends = await storage.getTrendsByDataset(datasetId);

      let content: string;
      let contentType: string;
      let filename: string;

      switch (format) {
        case 'csv':
          content = dataset.rawData as string;
          contentType = 'text/csv';
          filename = `${dataset.name}.csv`;
          break;
        case 'json':
          const exportData = {
            dataset: {
              name: dataset.name,
              uploadedAt: dataset.uploadedAt,
              summary: dataset.processedData
            },
            insights,
            trends
          };
          content = JSON.stringify(exportData, null, 2);
          contentType = 'application/json';
          filename = `${dataset.name}_analysis.json`;
          break;
        default:
          return res.status(400).json({ message: "Unsupported export format" });
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(content);

    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
