import { type Dataset, type InsertDataset, type Insight, type InsertInsight, type Trend, type InsertTrend } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Dataset operations
  createDataset(dataset: InsertDataset): Promise<Dataset>;
  getDataset(id: string): Promise<Dataset | undefined>;
  getAllDatasets(): Promise<Dataset[]>;
  deleteDataset(id: string): Promise<void>;

  // Insight operations
  createInsight(insight: InsertInsight): Promise<Insight>;
  getInsightsByDataset(datasetId: string): Promise<Insight[]>;
  getAllInsights(): Promise<Insight[]>;

  // Trend operations
  createTrend(trend: InsertTrend): Promise<Trend>;
  getTrendsByDataset(datasetId: string): Promise<Trend[]>;
  getAllTrends(): Promise<Trend[]>;
}

export class MemStorage implements IStorage {
  private datasets: Map<string, Dataset>;
  private insights: Map<string, Insight>;
  private trends: Map<string, Trend>;

  constructor() {
    this.datasets = new Map();
    this.insights = new Map();
    this.trends = new Map();
  }

  async createDataset(insertDataset: InsertDataset): Promise<Dataset> {
    const id = randomUUID();
    const dataset: Dataset = { 
      ...insertDataset, 
      id,
      uploadedAt: new Date()
    };
    this.datasets.set(id, dataset);
    return dataset;
  }

  async getDataset(id: string): Promise<Dataset | undefined> {
    return this.datasets.get(id);
  }

  async getAllDatasets(): Promise<Dataset[]> {
    return Array.from(this.datasets.values()).sort((a, b) => 
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async deleteDataset(id: string): Promise<void> {
    this.datasets.delete(id);
    // Clean up related insights and trends
    Array.from(this.insights.entries()).forEach(([insightId, insight]) => {
      if (insight.datasetId === id) {
        this.insights.delete(insightId);
      }
    });
    Array.from(this.trends.entries()).forEach(([trendId, trend]) => {
      if (trend.datasetId === id) {
        this.trends.delete(trendId);
      }
    });
  }

  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const id = randomUUID();
    const insight: Insight = { 
      ...insertInsight, 
      id,
      createdAt: new Date()
    };
    this.insights.set(id, insight);
    return insight;
  }

  async getInsightsByDataset(datasetId: string): Promise<Insight[]> {
    return Array.from(this.insights.values())
      .filter(insight => insight.datasetId === datasetId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getAllInsights(): Promise<Insight[]> {
    return Array.from(this.insights.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createTrend(insertTrend: InsertTrend): Promise<Trend> {
    const id = randomUUID();
    const trend: Trend = { 
      ...insertTrend, 
      id,
      createdAt: new Date()
    };
    this.trends.set(id, trend);
    return trend;
  }

  async getTrendsByDataset(datasetId: string): Promise<Trend[]> {
    return Array.from(this.trends.values())
      .filter(trend => trend.datasetId === datasetId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getAllTrends(): Promise<Trend[]> {
    return Array.from(this.trends.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export const storage = new MemStorage();
