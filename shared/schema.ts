import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table (existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Download history table
export const downloadHistory = pgTable("download_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: text("video_id").notNull(),
  title: text("title").notNull(),
  channel: text("channel").notNull(),
  type: text("type").notNull(), // 'video' or 'audio'
  quality: text("quality").notNull(),
  format: text("format").notNull(),
  fileSize: integer("file_size").notNull(),
  filePath: text("file_path").notNull(),
  thumbnail: text("thumbnail"),
  url: text("url").notNull(),
  duration: text("duration"),
  views: text("views"),
  downloadedAt: timestamp("downloaded_at").defaultNow(),
});

// Types for API
export interface Video {
  id: string;
  title: string;
  channel: string;
  url: string;
  thumbnail: string;
  duration: string;
  views: string | number;
}

export interface VideoQuality {
  format_id: string;
  ext: string;
  resolution: string | null;
  filesize: number | null;
}

export interface DownloadRequest {
  url: string;
  type: 'video' | 'audio';
  quality: string;
  title: string;
  channel: string;
}

export interface DownloadItem {
  id: string;
  title: string;
  channel: string;
  type: 'video' | 'audio';
  quality: string;
  format?: string;
  url: string;
  thumbnail: string;
  progress: number;
  downloadedSize: number;
  totalSize: number;
  speed: number;
  eta: number | null;
  status: 'downloading' | 'completed' | 'error' | 'cancelled';
  startedAt: Date;
}

export interface HistoryItem {
  id: string;
  videoId: string;
  title: string;
  channel: string;
  type: 'video' | 'audio';
  quality: string;
  format: string;
  fileSize: number;
  filePath: string;
  thumbnail: string;
  url: string;
  duration: string;
  views: string;
  downloadedAt: Date;
}

// Zod schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDownloadHistorySchema = createInsertSchema(downloadHistory).omit({
  id: true,
  downloadedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDownloadHistory = z.infer<typeof insertDownloadHistorySchema>;
export type SelectDownloadHistory = typeof downloadHistory.$inferSelect;
