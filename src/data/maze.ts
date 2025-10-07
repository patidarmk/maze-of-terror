export const TILE_TYPE = {
  WALL: 1,
  PATH: 0,
};

export const ENTITY_TYPE = {
  PLAYER: 'S',
  GOAL: 'G',
  ENEMY: 'E',
};

export const GAME_CONFIG = {
  LANTERN_RADIUS: 2,
  ENEMY_CHASE_DISTANCE: 8, // Increased chase distance
};

export type Position = {
  x: number;
  y: number;
};

export type Enemy = {
  id: number;
  initialPos: Position;
  currentPos: Position;
  status: 'idle' | 'chasing' | 'returning';
};

export type GameState = 'playing' | 'won' | 'lost' | 'loading';

type MazeNeighbor = {
  x: number;
  y: number;
  wall: { x: number; y: number };
};

/**
 * Generates a new maze using a recursive backtracker algorithm.
 * @param width - The width of the maze (must be an odd number).
 * @param height - The height of the maze (must be an odd number).
 * @param numEnemies - The number of enemies to place in the maze.
 * @returns An object containing the maze grid and entity positions.
 */
export const generateMazeData = (width: number, height: number, numEnemies: number) => {
  // 1. Initialize grid with walls
  const maze = Array(height).fill(null).map(() => Array(width).fill(TILE_TYPE.WALL));

  // 2. Recursive backtracker for maze generation
  const stack: Position[] = [];
  const startPos = { x: 1, y: 1 };
  maze[startPos.y][startPos.x] = TILE_TYPE.PATH;
  stack.push(startPos);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors: MazeNeighbor[] = [];
    const directions = [ { x: 0, y: -2 }, { x: 0, y: 2 }, { x: -2, y: 0 }, { x: 2, y: 0 } ];
    directions.sort(() => Math.random() - 0.5); // Shuffle directions

    for (const dir of directions) {
      const nx = current.x + dir.x;
      const ny = current.y + dir.y;
      if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1 && maze[ny][nx] === TILE_TYPE.WALL) {
        neighbors.push({ x: nx, y: ny, wall: { x: current.x + dir.x / 2, y: current.y + dir.y / 2 } });
      }
    }

    if (neighbors.length > 0) {
      const { x: nextX, y: nextY, wall } = neighbors[0];
      maze[nextY][nextX] = TILE_TYPE.PATH;
      maze[wall.y][wall.x] = TILE_TYPE.PATH;
      stack.push({ x: nextX, y: nextY });
    } else {
      stack.pop();
    }
  }

  // 3. Place entities
  const playerStart: Position = { x: 1, y: 1 };
  const goalPosition: Position = { x: Math.floor(width / 2) | 1, y: Math.floor(height / 2) | 1 };
  maze[goalPosition.y][goalPosition.x] = TILE_TYPE.PATH; // Ensure goal is reachable

  // Find dead-ends for enemy placement
  const deadEnds: Position[] = [];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      if (maze[y][x] === TILE_TYPE.PATH) {
        let wallCount = 0;
        if (maze[y - 1][x] === TILE_TYPE.WALL) wallCount++;
        if (maze[y + 1][x] === TILE_TYPE.WALL) wallCount++;
        if (maze[y][x - 1] === TILE_TYPE.WALL) wallCount++;
        if (maze[y][x + 1] === TILE_TYPE.WALL) wallCount++;
        
        const isStartOrGoal = (x === playerStart.x && y === playerStart.y) || (x === goalPosition.x && y === goalPosition.y);
        if (wallCount >= 3 && !isStartOrGoal) {
          deadEnds.push({ x, y });
        }
      }
    }
  }
  deadEnds.sort(() => Math.random() - 0.5); // Shuffle for random placement

  // Place enemies
  const enemies: Enemy[] = [];
  for (let i = 0; i < numEnemies && i < deadEnds.length; i++) {
    const pos = deadEnds[i];
    enemies.push({ id: i, initialPos: pos, currentPos: pos, status: 'idle' });
  }

  return { maze, playerStart, goalPosition, enemies };
};