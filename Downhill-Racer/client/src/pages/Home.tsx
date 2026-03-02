import React, { useState } from "react";
import { GameCanvas } from "@/components/game/GameCanvas";
import { Leaderboard } from "@/components/Leaderboard";
import { NeonButton } from "@/components/NeonButton";
import { useCreateScore } from "@/hooks/use-scores";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { AlertCircle, TerminalSquare } from "lucide-react";

type GameState = 'menu' | 'playing' | 'gameover';

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [finalScore, setFinalScore] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  
  const createScoreMutation = useCreateScore();

  const startGame = () => {
    setGameState('playing');
    setHasSubmitted(false);
  };

  const handleGameOver = (score: number) => {
    setFinalScore(score);
    setGameState('gameover');
    if (score > 1000) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff00ff', '#00ffff', '#ffffff']
      });
    }
  };

  const submitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || hasSubmitted) return;

    createScoreMutation.mutate(
      { playerName: playerName.toUpperCase().substring(0, 10), score: finalScore },
      {
        onSuccess: () => {
          setHasSubmitted(true);
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#00ffff']
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#ff00ff']
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 overflow-x-hidden">
      
      {/* Title Header */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-8 text-center"
      >
        <h1 className="text-4xl md:text-6xl font-display text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-accent neon-text-primary tracking-tighter">
          DOWNHILL FURY
        </h1>
        <p className="mt-2 text-muted-foreground tracking-[0.3em] text-sm md:text-base flex items-center justify-center gap-2">
          <TerminalSquare className="w-4 h-4 text-accent" /> 
          CYBER-GRID PROTOCOL ACTIVE
        </p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full max-w-6xl">
        
        {/* Game Container */}
        <div className="relative flex-shrink-0 mx-auto w-full max-w-[400px]">
          <GameCanvas 
            isPlaying={gameState === 'playing'} 
            onGameOver={handleGameOver} 
          />

          {/* Menu Overlay */}
          <AnimatePresence>
            {gameState === 'menu' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg border border-accent/20 z-10"
              >
                <div className="bg-card/90 p-8 rounded-xl border border-primary/50 neon-box-primary text-center max-w-[85%]">
                  <h2 className="text-2xl font-display text-white mb-6">READY?</h2>
                  
                  <div className="text-left text-xs md:text-sm text-muted-foreground space-y-3 mb-8 font-sans bg-black/50 p-4 rounded border border-white/10">
                    <p className="flex justify-between gap-4"><span>[LEFT/RIGHT]</span> <span className="text-primary">STEER</span></p>
                    <p className="flex justify-between gap-4"><span>[SPACE]</span> <span className="text-primary">JUMP</span></p>
                    <p className="hidden md:flex justify-between gap-4"><span>[UP]</span> <span className="text-accent">BOOST</span></p>
                    <p className="hidden md:flex justify-between gap-4"><span>[DOWN]</span> <span className="text-white">BRAKE</span></p>
                    <p className="md:hidden text-center text-[10px] text-accent/70 mt-2 italic">MOBILE: TAP BOTTOM L/R TO STEER, TOP TO JUMP</p>
                  </div>

                  <NeonButton onClick={startGame} className="w-full text-lg py-4">
                    INSERT COIN
                  </NeonButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Game Over Overlay */}
          <AnimatePresence>
            {gameState === 'gameover' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-background/90 backdrop-blur-md flex flex-col items-center justify-center rounded-lg border-2 border-destructive/50 z-20"
              >
                <h2 className="text-4xl font-display text-destructive neon-text-primary mb-2 drop-shadow-[0_0_15px_rgba(255,0,0,0.8)]">
                  CRASHED
                </h2>
                <div className="text-2xl text-white font-display mb-8">
                  SCORE: <span className="text-accent">{finalScore}</span>
                </div>

                {!hasSubmitted ? (
                  <form onSubmit={submitScore} className="w-[80%] max-w-sm flex flex-col gap-4">
                    <label className="text-sm tracking-widest text-primary font-display">ENTER INITIALS:</label>
                    <input
                      autoFocus
                      type="text"
                      maxLength={10}
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                      className="bg-black/60 border-2 border-primary/50 rounded p-3 text-center text-xl font-display text-white focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(255,0,255,0.5)] transition-all uppercase"
                      placeholder="AAA"
                      disabled={createScoreMutation.isPending}
                    />
                    
                    {createScoreMutation.isError && (
                      <div className="text-destructive text-xs flex items-center gap-1 mt-1 bg-destructive/10 p-2 rounded">
                        <AlertCircle className="w-3 h-3" />
                        {createScoreMutation.error.message}
                      </div>
                    )}

                    <NeonButton 
                      type="submit" 
                      variant="primary" 
                      disabled={!playerName.trim() || createScoreMutation.isPending}
                      className="mt-2"
                    >
                      {createScoreMutation.isPending ? "UPLOADING..." : "UPLOAD SCORE"}
                    </NeonButton>
                  </form>
                ) : (
                  <div className="w-[80%] max-w-sm text-center mb-6 border border-accent/50 bg-accent/10 p-4 rounded text-accent font-display text-sm">
                    RECORD UPLOADED
                  </div>
                )}

                <div className="mt-8">
                  <NeonButton onClick={startGame} variant="accent">
                    PLAY AGAIN
                  </NeonButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Leaderboard Section */}
        <div className="w-full lg:w-auto flex-1 flex justify-center lg:justify-start">
          <Leaderboard />
        </div>

      </div>
    </div>
  );
}
