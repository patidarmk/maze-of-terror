import { Button } from "@/components/ui/button";
import { GameState } from "@/data/maze";

interface GameOverlayProps {
  gameState: GameState;
  onRestart: () => void;
}

export const GameOverlay = ({ gameState, onRestart }: GameOverlayProps) => {
  if (gameState === 'playing' || gameState === 'loading') return null;

  const message = gameState === 'won' ? "You Escaped!" : "You Were Caught!";
  const description = gameState === 'won' 
    ? "You found your way through the darkness." 
    : "The terror of the maze consumed you.";

  return (
    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10">
      <div className="text-center text-white p-8 bg-slate-800/80 rounded-xl shadow-2xl backdrop-blur-sm border border-slate-700">
        <h2 className="text-5xl font-bold mb-2 font-serif">{message}</h2>
        <p className="text-lg text-slate-300 mb-6">{description}</p>
        <Button onClick={onRestart} size="lg" variant={gameState === 'won' ? 'default' : 'destructive'}>
          Play Again
        </Button>
      </div>
    </div>
  );
};