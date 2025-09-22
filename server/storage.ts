import { type User, type InsertUser, type HistoryItem, type InsertDownloadHistory, type SelectDownloadHistory } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Download history methods
  addDownloadHistory(item: InsertDownloadHistory): Promise<HistoryItem>;
  getDownloadHistory(): Promise<HistoryItem[]>;
  getDownloadHistoryItem(id: string): Promise<HistoryItem | undefined>;
  clearDownloadHistory(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private downloadHistory: Map<string, HistoryItem>;

  constructor() {
    this.users = new Map();
    this.downloadHistory = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async addDownloadHistory(item: InsertDownloadHistory): Promise<HistoryItem> {
    const id = randomUUID();
    const historyItem: HistoryItem = {
      ...item,
      id,
      type: item.type as 'video' | 'audio',
      downloadedAt: new Date()
    };
    this.downloadHistory.set(id, historyItem);
    return historyItem;
  }

  async getDownloadHistory(): Promise<HistoryItem[]> {
    return Array.from(this.downloadHistory.values())
      .sort((a, b) => b.downloadedAt.getTime() - a.downloadedAt.getTime());
  }

  async getDownloadHistoryItem(id: string): Promise<HistoryItem | undefined> {
    return this.downloadHistory.get(id);
  }

  async clearDownloadHistory(): Promise<void> {
    this.downloadHistory.clear();
  }
}

export const storage = new MemStorage();
