import { useState, useEffect, useCallback } from 'react';
import { MAZE_LAYOUT, TILE_TYPE, ENTITY_TYPE, GAME_CONFIG, Position, Enemy, GameState } from '@/data/maze';

const MAZE_WIDTH = MAZE_LAYOUT[0].length;
const MAZE_HEIGHT = MAZE_LAYOUT.length;

const parseMazeLayout = () => {
  const maze: number[][] = [];
  let playerStart: Position = { x: 0, y: 0 };
  let goalPosition: Position = { x: 0, y: 0 };
  const enemies: Enemy[] = [];
  let enemyId = 0;

  MAZE_LAYOUT.forEach((row, y) => {
    const mazeRow: number[] = [];
    row.split('').forEach((char, x) => {
      switch (char) {
        case ENTITY_TYPE.PLAYER:
          playerStart = { x, y };
          mazeRow.push(TILE_TYPE.PATH);
          break;
        case ENTITY_TYPE.GOAL:
          goalPosition = { x, y };
          mazeRow.push(TILE_TYPE.PATH);
          break;
        case ENTITY_TYPE.ENEMY:
          enemies.push({ id: enemyId++, initialPos: { x, y }, currentPos: { x, y }, status: 'idle' });
          mazeRow.push(TILE_TYPE.PATH);
          break;
        case '1':
          mazeRow.push(TILE_TYPE.WALL);
          break;
        default:
          mazeRow.push(TILE_TYPE.PATH);
          break;
      }
    });
    maze.push(mazeRow);
  });
  return { maze, playerStart, goalPosition, enemies };
};

export const useMazeGame = () => {
  const [gameState, setGameState] = useState<GameState>('loading');
  const [maze, setMaze] = useState<number[][]>([]);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 0, y: 0 });
  const [goalPos, setGoalPos] = useState<Position>({ x: 0, y: 0 });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [visibility, setVisibility] = useState<boolean[][]>([]);

  const initializeGame = useCallback(() => {
    const { maze, playerStart, goalPosition, enemies } = parseMazeLayout();
    setMaze(maze);
    setPlayerPos(playerStart);
    setGoalPos(goalPosition);
    setEnemies(enemies);
    const newVisibility = Array(MAZE_HEIGHT).fill(null).map(() => Array(MAZE_WIDTH).fill(false));
    setVisibility(newVisibility);
    setGameState('playing');
  }, []);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    if (gameState !== 'playing' || !visibility.length) return;

    const newVisibility = [...visibility.map(row => [...row])];
    for (let y = -GAME_CONFIG.LANTERN_RADIUS; y <= GAME_CONFIG.LANTERN_RADIUS; y++) {
      for (let x = -GAME_CONFIG.LANTERN_RADIUS; x <= GAME_CONFIG.LANTERN_RADIUS; x++) {
        if (Math.sqrt(x * x + y * y) <= GAME_CONFIG.LANTERN_RADIUS) {
          const checkX = playerPos.x + x;
          const checkY = playerPos.y + y;
          if (checkX >= 0 && checkX < MAZE_WIDTH && checkY >= 0 && checkY < MAZE_HEIGHT) {
            newVisibility[checkY][checkX] = true;
          }
        }
      }
    }
    setVisibility(newVisibility);
  }, [playerPos, gameState]);

  const moveEnemies = useCallback(() => {
    if (gameState !== 'playing') return;

    let newGameState: GameState = gameState;

    const updatedEnemies = enemies.map(enemy => {
      const newEnemy = { ...enemy, currentPos: { ...enemy.currentPos } };
      const isVisible = visibility.length && visibility[enemy.currentPos.y][enemy.currentPos.x];
      const distanceToPlayer = Math.abs(playerPos.x - enemy.currentPos.x) + Math.abs(playerPos.y - enemy.currentPos.y);

      if (isVisible && newEnemy.status === 'idle') {
        newEnemy.status = 'chasing';
      }

      if (newEnemy.status === 'chasing') {
        if (distanceToPlayer > GAME_CONFIG.ENEMY_CHASE_DISTANCE) {
          newEnemy.status = 'returning';
        } else {
          const dx = playerPos.x - newEnemy.currentPos.x;
          const dy = playerPos.y - newEnemy.currentPos.y;
          let nextX = newEnemy.currentPos.x;
          let nextY = newEnemy.currentPos.y;

          if (Math.abs(dx) > Math.abs(dy)) {
            nextX += Math.sign(dx);
          } else {
            nextY += Math.sign(dy);
          }

          if (maze[nextY] && maze[nextY][nextX] !== TILE_TYPE.WALL) {
            newEnemy.currentPos = { x: nextX, y: nextY };
          }
        }
      } else if (newEnemy.status === 'returning') {
        if (newEnemy.currentPos.x === newEnemy.initialPos.x && newEnemy.currentPos.y === newEnemy.initialPos.y) {
          newEnemy.status = 'idle';
        } else {
          const dx = newEnemy.initialPos.x - newEnemy.currentPos.x;
          const dy = newEnemy.initialPos.y - newEnemy.currentPos.y;
          let nextX = newEnemy.currentPos.x;
          let nextY = newEnemy.currentPos.y;

          if (dx !== 0) nextX += Math.sign(dx);
          else if (dy !== 0) nextY += Math.sign(dy);

          if (maze[nextY] && maze[nextY][nextX] !== TILE_TYPE.WALL) {
            newEnemy.currentPos = { x: nextX, y: nextY };
          }
        }
      }
      
      if (newEnemy.currentPos.x === playerPos.x && newEnemy.currentPos.y === playerPos.y) {
        newGameState = 'lost';
      }

      return newEnemy;
    });

    setEnemies(updatedEnemies);
    if (newGameState !== gameState) {
      setGameState(newGameState);
    }
  }, [enemies, playerPos, maze, visibility, gameState]);

  const handlePlayerMove = useCallback((dx: number, dy: number) => {
    if (gameState !== 'playing') return;

    const nextPos = { x: playerPos.x + dx, y: playerPos.y + dy };

    if (
      nextPos.y >= 0 &&
      nextPos.y < MAZE_HEIGHT &&
      nextPos.x >= 0 &&
      nextPos.x < MAZE_WIDTH &&
      maze[nextPos.y][nextPos.x] !== TILE_TYPE.WALL
    ) {
      setPlayerPos(nextPos);

      if (nextPos.x === goalPos.x && nextPos.y === goalPos.y) {
        setGameState('won');
      }
    }
  }, [playerPos, maze, goalPos, gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      e.preventDefault();
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          handlePlayerMove(0, -1);
          break;
        case 'ArrowDown':
        case 's':
          handlePlayerMove(0, 1);
          break;
        case 'ArrowLeft':
        case 'a':
          handlePlayerMove(-1, 0);
          break;
        case 'ArrowRight':
        case 'd':
          handlePlayerMove(1, 0);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePlayerMove, gameState]);

  useEffect(() => {
    if (gameState === 'playing') {
      const timer = setTimeout(moveEnemies, 150);
      return () => clearTimeout(timer);
    }
  }, [playerPos, gameState, moveEnemies]);


  return {
    gameState,
    maze,
    playerPos,
    goalPos,
    enemies,
    visibility,
    initializeGame,
  };
};