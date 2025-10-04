import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const datasets = pgTable("datasets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  rawData: jsonb("raw_data").notNull(),
  processedData: jsonb("processed_data"),
  totalRecords: integer("total_records").notNull(),
  totalFields: integer("total_fields").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const insights = pgTable("insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  datasetId: varchar("dataset_id").references(() => datasets.id).notNull(),
  type: text("type").notNull(), // 'trend', 'anomaly', 'distribution', 'color'
  title: text("title").notNull(),
  description: text("description").notNull(),
  confidence: decimal("confidence", { precision: 5, scale: 2 }).notNull(),
  impact: text("impact").notNull(), // 'high', 'medium', 'low'
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const trends = pgTable("trends", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  datasetId: varchar("dataset_id").references(() => datasets.id).notNull(),
  field: text("field").notNull(),
  trendType: text("trend_type").notNull(), // 'increasing', 'decreasing', 'seasonal', 'stable'
  strength: decimal("strength", { precision: 5, scale: 2 }).notNull(),
  data: jsonb("data").notNull(),
  timeframe: text("timeframe").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDatasetSchema = createInsertSchema(datasets).omit({
  id: true,
  uploadedAt: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export const insertTrendSchema = createInsertSchema(trends).omit({
  id: true,
  createdAt: true,
});

export type InsertDataset = z.infer<typeof insertDatasetSchema>;
export type Dataset = typeof datasets.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;
export type Insight = typeof insights.$inferSelect;
export type InsertTrend = z.infer<typeof insertTrendSchema>;
export type Trend = typeof trends.$inferSelect;
