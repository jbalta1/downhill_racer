## Packages
framer-motion | Page transitions and UI animations for the arcade feel
canvas-confetti | Celebration effect when submitting high scores
@types/canvas-confetti | Types for canvas-confetti

## Notes
- The game uses an internal fixed resolution of 400x600 but scales via CSS for responsiveness.
- Scores API requires a POST to `/api/scores` with `{ playerName, score }`.
- Leaderboard fetches from GET `/api/scores`.
- Fonts 'Press Start 2P' and 'Rajdhani' are imported for the retro arcade aesthetic.
