import { db } from "./db";
import { scores, type CreateScoreRequest, type ScoreResponse } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getTopScores(): Promise<ScoreResponse[]>;
  createScore(score: CreateScoreRequest): Promise<ScoreResponse>;
}

export class DatabaseStorage implements IStorage {
  async getTopScores(): Promise<ScoreResponse[]> {
    return await db.select()
      .from(scores)
      .orderBy(desc(scores.score))
      .limit(10);
  }

  async createScore(score: CreateScoreRequest): Promise<ScoreResponse> {
    const [newScore] = await db.insert(scores).values(score).returning();
    return newScore;
  }
}

export const storage = new DatabaseStorage();
