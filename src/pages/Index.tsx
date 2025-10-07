import { useMazeGame } from '@/hooks/useMazeGame';
import { MazeGrid } from '@/components/game/MazeGrid';
import { GameOverlay } from '@/components/game/GameOverlay';
import { MadeWithApplaa } from "@/components/made-with-applaa";

const Index = () => {
  const {
    gameState,
    maze,
    playerPos,
    goalPos,
    enemies,
    visibility,
    initializeGame,
  } = useMazeGame();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-white p-4">
      <header className="text-center mb-6">
        <h1 className="text-5xl font-bold font-serif tracking-wider text-red-500/90">
          Maze of Terror
        </h1>
        <p className="text-slate-400 mt-2">Find the gem in the darkness. Avoid what lurks within.</p>
        <p className="text-slate-500 text-sm mt-1">Use Arrow Keys or WASD to move.</p>
      </header>
      
      <main className="relative">
        <GameOverlay gameState={gameState} onRestart={initializeGame} />
        <MazeGrid
          maze={maze}
          visibility={visibility}
          playerPos={playerPos}
          goalPos={goalPos}
          enemies={enemies}
        />
      </main>

      <footer className="absolute bottom-0 w-full">
        <MadeWithApplaa />
      </footer>
    </div>
  );
};

export default Index;