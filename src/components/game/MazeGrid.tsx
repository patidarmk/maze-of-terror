import { TILE_TYPE, Position, Enemy } from '@/data/maze';
import { cn } from '@/lib/utils';
import { Flame, Ghost, Gem } from 'lucide-react';

interface MazeGridProps {
  maze: number[][];
  visibility: boolean[][];
  playerPos: Position;
  goalPos: Position;
  enemies: Enemy[];
}

const TILE_SIZE = 24; // in pixels

export const MazeGrid = ({ maze, visibility, playerPos, goalPos, enemies }: MazeGridProps) => {
  if (!maze.length || !visibility.length) {
    return <div>Loading...</div>;
  }

  const isEntityVisible = (pos: Position) => visibility[pos.y]?.[pos.x] || false;

  return (
    <div 
      className="relative bg-black grid border-2 border-slate-700 shadow-2xl"
      style={{
        gridTemplateColumns: `repeat(${maze[0].length}, ${TILE_SIZE}px)`,
        gridTemplateRows: `repeat(${maze.length}, ${TILE_SIZE}px)`,
      }}
    >
      {maze.map((row, y) =>
        row.map((tile, x) => {
          const isVisible = visibility[y][x];
          const isPlayerPos = playerPos.x === x && playerPos.y === y;
          const isGoalPos = goalPos.x === x && goalPos.y === y;
          
          return (
            <div
              key={`${y}-${x}`}
              className={cn(
                "flex items-center justify-center transition-colors duration-500",
                tile === TILE_TYPE.WALL ? 'bg-slate-900' : 'bg-slate-700',
                !isVisible && 'bg-black',
              )}
              style={{ width: TILE_SIZE, height: TILE_SIZE }}
            >
              {isVisible && isGoalPos && !isPlayerPos && <Gem className="text-cyan-400 animate-pulse" size={18} />}
            </div>
          );
        })
      )}
      
      {/* Player */}
      <div
        className="absolute transition-all duration-150 ease-in-out flex items-center justify-center"
        style={{
          transform: `translate(${playerPos.x * TILE_SIZE}px, ${playerPos.y * TILE_SIZE}px)`,
          width: TILE_SIZE,
          height: TILE_SIZE,
        }}
      >
        <Flame className="text-amber-400" size={20} />
      </div>

      {/* Enemies */}
      {enemies.map(enemy => isEntityVisible(enemy.currentPos) && (
        <div
          key={enemy.id}
          className="absolute transition-all duration-150 ease-in-out flex items-center justify-center"
          style={{
            transform: `translate(${enemy.currentPos.x * TILE_SIZE}px, ${enemy.currentPos.y * TILE_SIZE}px)`,
            width: TILE_SIZE,
            height: TILE_SIZE,
          }}
        >
          <Ghost className={cn(
            "text-red-500",
            enemy.status === 'chasing' && 'animate-bounce'
          )} size={20} />
        </div>
      ))}
    </div>
  );
};