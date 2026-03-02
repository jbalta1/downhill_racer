import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.scores.list.path, async (req, res) => {
    try {
      const topScores = await storage.getTopScores();
      res.json(topScores);
    } catch (err) {
      console.error("Error fetching scores:", err);
      res.status(500).json({ message: "Failed to fetch scores" });
    }
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input.parse(req.body);
      const newScore = await storage.createScore(input);
      res.status(201).json(newScore);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("Error creating score:", err);
      res.status(500).json({ message: "Failed to create score" });
    }
  });

  seedDatabase().catch(console.error);

  return httpServer;
}

export async function seedDatabase() {
  try {
    const existingScores = await storage.getTopScores();
    if (existingScores.length === 0) {
      await storage.createScore({ playerName: "Player1", score: 1000 });
      await storage.createScore({ playerName: "ProGamer", score: 2500 });
      await storage.createScore({ playerName: "NoobMaster", score: 500 });
    }
  } catch (err) {
    console.error("Error seeding database:", err);
  }
}
