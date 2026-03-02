import React from "react";
import { useScores } from "@/hooks/use-scores";
import { Trophy, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export function Leaderboard() {
  const { data: scores, isLoading, isError } = useScores();

  return (
    <div className="w-full max-w-md p-6 rounded-xl neon-box-accent bg-background/60 backdrop-blur-md">
      <div className="flex items-center gap-3 mb-6 border-b border-accent/30 pb-4">
        <Trophy className="w-6 h-6 text-accent animate-pulse" />
        <h2 className="text-xl text-accent neon-text-accent m-0">Top Pilots</h2>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-10 opacity-70">
          <Loader2 className="w-8 h-8 text-accent animate-spin mb-4" />
          <p className="font-display text-xs text-accent">ACCESSING MAINFRAME...</p>
        </div>
      )}

      {isError && (
        <div className="flex flex-col items-center justify-center py-10 text-destructive">
          <AlertCircle className="w-8 h-8 mb-4" />
          <p className="font-display text-xs">CONNECTION FAILED</p>
        </div>
      )}

      {!isLoading && !isError && scores?.length === 0 && (
        <div className="text-center py-8 text-muted-foreground font-display text-xs">
          NO RECORDS FOUND.<br/>BE THE FIRST.
        </div>
      )}

      {!isLoading && !isError && scores && scores.length > 0 && (
        <ul className="space-y-3">
          {scores.map((score, index) => (
            <motion.li 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              key={score.id} 
              className="flex justify-between items-center p-3 rounded bg-accent/5 border border-accent/20 hover:bg-accent/10 transition-colors"
            >
              <div className="flex items-center gap-4">
                <span className="font-display text-xs text-accent/70 w-4">{index + 1}.</span>
                <span className="font-bold text-lg tracking-wider">{score.playerName}</span>
              </div>
              <span className="font-display text-primary">{score.score.toLocaleString()}</span>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
