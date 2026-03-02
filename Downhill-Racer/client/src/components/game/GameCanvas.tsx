import React, { useEffect, useRef, useState } from 'react';

interface GameCanvasProps {
  isPlaying: boolean;
  onGameOver: (score: number) => void;
}

export function GameCanvas({ isPlaying, onGameOver }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  // Mutable state to avoid re-rendering react on every frame
  const gameState = useRef({
    player: { x: 190, y: 480, width: 20, height: 40, speed: 6, jumping: false, jumpTimer: 0 },
    obstacles: [] as Array<{ x: number, y: number, width: number, height: number, type: string }>,
    score: 0,
    speed: 3,
    gameOver: false,
    keys: {} as Record<string, boolean>,
    particles: [] as Array<{ x: number, y: number, vx: number, vy: number, life: number, color: string }>,
    roadOffset: 0
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling with arrows/space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      gameState.current.keys[e.code] = true;
      
      // Handle Jump Trigger
      if (e.code === 'Space' && !gameState.current.player.jumping && isPlaying && !gameState.current.gameOver) {
        gameState.current.player.jumping = true;
        gameState.current.player.jumpTimer = 0;
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      gameState.current.keys[e.code] = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!isPlaying || gameState.current.gameOver) return;
      e.preventDefault();
      const touch = e.touches[0];
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = ((touch.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((touch.clientY - rect.top) / rect.height) * canvas.height;

      // Jump if tapping top half
      if (y < canvas.height * 0.5) {
        if (!gameState.current.player.jumping) {
          gameState.current.player.jumping = true;
          gameState.current.player.jumpTimer = 0;
        }
      } else {
        // Steering based on horizontal position in bottom half
        if (x < canvas.width * 0.4) {
          gameState.current.keys['ArrowLeft'] = true;
          gameState.current.keys['ArrowRight'] = false;
        } else if (x > canvas.width * 0.6) {
          gameState.current.keys['ArrowRight'] = true;
          gameState.current.keys['ArrowLeft'] = false;
        } else {
          // Center tap in bottom half = Boost? Let's just say clear steering
          gameState.current.keys['ArrowLeft'] = false;
          gameState.current.keys['ArrowRight'] = false;
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isPlaying || gameState.current.gameOver) return;
      e.preventDefault();
      const touch = e.touches[0];
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = ((touch.clientX - rect.left) / rect.width) * canvas.width;

      if (x < canvas.width * 0.4) {
        gameState.current.keys['ArrowLeft'] = true;
        gameState.current.keys['ArrowRight'] = false;
      } else if (x > canvas.width * 0.6) {
        gameState.current.keys['ArrowRight'] = true;
        gameState.current.keys['ArrowLeft'] = false;
      } else {
        gameState.current.keys['ArrowLeft'] = false;
        gameState.current.keys['ArrowRight'] = false;
      }
    };

    const handleTouchEnd = () => {
      gameState.current.keys['ArrowLeft'] = false;
      gameState.current.keys['ArrowRight'] = false;
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
      canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
      canvas.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (canvas) {
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
      }
    };
  }, [isPlaying]);

  // Main Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset state if we just started playing
    if (isPlaying) {
      gameState.current = {
        player: { x: 190, y: 480, width: 24, height: 40, speed: 6, jumping: false, jumpTimer: 0 },
        obstacles: [],
        score: 0,
        speed: 4,
        gameOver: false,
        keys: {},
        particles: [],
        roadOffset: 0
      };
    }

    const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number, offset: number, speed: number) => {
      ctx.fillStyle = '#05050A';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)';
      ctx.lineWidth = 1;

      // Vertical lines (perspective simulation slightly)
      const centerX = width / 2;
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(centerX + i * 40, 0);
        ctx.lineTo(centerX + i * 80, height);
        ctx.stroke();
      }

      // Horizontal lines moving down
      gameState.current.roadOffset = (offset + speed) % 50;
      for (let i = 0; i < height; i += 50) {
        let y = i + gameState.current.roadOffset;
        // Fade out lines near top
        ctx.strokeStyle = `rgba(255, 0, 255, ${Math.min(0.4, y / height)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    };

    const loop = () => {
      if (!isPlaying) return;

      const state = gameState.current;

      if (state.gameOver) {
        onGameOver(Math.floor(state.score));
        return; // Halt loop
      }

      // --- UPDATE LOGIC ---
      state.score += (state.speed * 0.05);
      state.speed += 0.001; // Increase difficulty

      // Player Movement
      if (state.keys['ArrowLeft']) state.player.x -= state.player.speed;
      if (state.keys['ArrowRight']) state.player.x += state.player.speed;
      if (state.keys['ArrowDown']) {
        state.speed = Math.max(3, state.speed - 0.1); // Brake
      } else if (state.keys['ArrowUp']) {
        state.speed += 0.05; // Boost
      }

      // Bounds
      state.player.x = Math.max(10, Math.min(canvas.width - state.player.width - 10, state.player.x));

      // Jump Logic
      let jumpYOffset = 0;
      let jumpScale = 1;
      let shadowAlpha = 0.5;

      if (state.player.jumping) {
        state.player.jumpTimer++;
        const maxTimer = 45;
        if (state.player.jumpTimer > maxTimer) {
          state.player.jumping = false;
        } else {
          // Parabolic jump path
          const progress = state.player.jumpTimer / maxTimer;
          jumpYOffset = Math.sin(progress * Math.PI) * 60; // Max height 60px
          jumpScale = 1 + Math.sin(progress * Math.PI) * 0.3; // Grow up to 30% larger
          shadowAlpha = 0.1 + (1 - Math.sin(progress * Math.PI)) * 0.4;
        }
      }

      // Obstacle Spawning
      // Chance increases slightly with speed
      const spawnChance = 0.02 + (state.speed * 0.002);
      if (Math.random() < spawnChance) {
        state.obstacles.push({
          x: Math.random() * (canvas.width - 40) + 10,
          y: -50,
          width: 30 + Math.random() * 40,
          height: 20 + Math.random() * 20,
          type: Math.random() > 0.5 ? 'cyan' : 'pink'
        });
      }

      // Update & Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawGrid(ctx, canvas.width, canvas.height, state.roadOffset, state.speed * 2);

      // Obstacles
      for (let i = state.obstacles.length - 1; i >= 0; i--) {
        let obs = state.obstacles[i];
        obs.y += state.speed * 2.5; // Obstacles move faster than "road" lines for parallax

        // Collision Detection
        // Shrink collision box slightly to make it feel fairer
        const margin = 4;
        if (
          !state.player.jumping &&
          state.player.x + margin < obs.x + obs.width &&
          state.player.x + state.player.width - margin > obs.x &&
          state.player.y + margin < obs.y + obs.height &&
          state.player.y + state.player.height - margin > obs.y
        ) {
          state.gameOver = true;
          // Spawn death particles
          for(let p=0; p<20; p++) {
            state.particles.push({
              x: state.player.x + state.player.width/2,
              y: state.player.y + state.player.height/2,
              vx: (Math.random() - 0.5) * 10,
              vy: (Math.random() - 0.5) * 10,
              life: 1.0,
              color: '#ff00ff'
            });
          }
        }

        // Remove off-screen
        if (obs.y > canvas.height) {
          state.obstacles.splice(i, 1);
        } else {
          // Draw Obstacle
          const isPink = obs.type === 'pink';
          const color = isPink ? '#ff00a0' : '#00ffff';
          
          ctx.shadowBlur = 15;
          ctx.shadowColor = color;
          ctx.fillStyle = isPink ? 'rgba(255, 0, 160, 0.2)' : 'rgba(0, 255, 255, 0.2)';
          ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
          
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
          ctx.shadowBlur = 0; // reset
        }
      }

      // Draw Particles (if any)
      for (let i = state.particles.length - 1; i >= 0; i--) {
        let p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        if (p.life <= 0) {
          state.particles.splice(i, 1);
        } else {
          ctx.fillStyle = `rgba(255, 0, 255, ${p.life})`;
          ctx.fillRect(p.x, p.y, 4, 4);
        }
      }

      // Draw Player
      if (!state.gameOver) {
        const pX = state.player.x;
        const pY = state.player.y;
        const pW = state.player.width;
        const pH = state.player.height;

        // Shadow
        ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(pX + pW/2, pY + pH - 5, pW/1.5, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ship
        const drawY = pY - jumpYOffset;
        const drawW = pW * jumpScale;
        const drawH = pH * jumpScale;
        const drawX = pX - (drawW - pW)/2;

        ctx.shadowBlur = state.player.jumping ? 25 : 10;
        ctx.shadowColor = '#ff00ff';
        
        // Triangle shape
        ctx.beginPath();
        ctx.moveTo(drawX + drawW/2, drawY); // Top tip
        ctx.lineTo(drawX + drawW, drawY + drawH); // Bottom right
        ctx.lineTo(drawX + drawW/2, drawY + drawH - 10); // Bottom indent
        ctx.lineTo(drawX, drawY + drawH); // Bottom left
        ctx.closePath();

        ctx.fillStyle = '#ff00ff';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Thruster flame
        if (!state.player.jumping) {
          ctx.beginPath();
          ctx.moveTo(drawX + drawW/2 - 4, drawY + drawH - 8);
          ctx.lineTo(drawX + drawW/2 + 4, drawY + drawH - 8);
          ctx.lineTo(drawX + drawW/2, drawY + drawH + Math.random() * 15 + 5);
          ctx.fillStyle = '#00ffff';
          ctx.fill();
        }
      }

      // Draw HUD Score
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px "Press Start 2P"';
      ctx.textAlign = 'left';
      ctx.shadowBlur = 5;
      ctx.shadowColor = '#00ffff';
      ctx.fillText(`SCORE:${Math.floor(state.score)}`, 15, 30);
      
      // Speed multiplier
      ctx.fillStyle = '#ff00ff';
      ctx.textAlign = 'right';
      ctx.fillText(`x${(state.speed / 3).toFixed(1)}`, canvas.width - 15, 30);
      ctx.shadowBlur = 0;

      requestRef.current = requestAnimationFrame(loop);
    };

    if (isPlaying) {
      requestRef.current = requestAnimationFrame(loop);
    } else {
      // Draw static start screen background
      drawGrid(ctx, canvas.width, canvas.height, 0, 0);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, onGameOver]);

  return (
    <canvas 
      ref={canvasRef} 
      width={400} 
      height={600} 
      className="bg-black rounded-lg shadow-2xl neon-box-primary max-w-full h-auto aspect-[2/3]"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
