import React, { useState, useEffect, useCallback, useRef } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const BASE_SPEED = 120;

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  
  const directionRef = useRef(direction);
  const gameLoopRef = useRef<number | null>(null);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    onScoreChange(0);
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) return;
      
      if (!hasStarted && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        setHasStarted(true);
      }

      if (e.key === ' ') {
        setIsPaused((p) => !p);
        return;
      }

      const currentDir = directionRef.current;
      let newDir = { ...currentDir };

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) newDir = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) newDir = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) newDir = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) newDir = { x: 1, y: 0 };
          break;
      }

      if (newDir.x !== currentDir.x || newDir.y !== currentDir.y) {
        directionRef.current = newDir;
        setDirection(newDir);
      }
    },
    [gameOver, hasStarted]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused || !hasStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y,
      };

      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      if (
        prevSnake.some(
          (segment) => segment.x === newHead.x && segment.y === newHead.y
        )
      ) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreChange(newScore);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [gameOver, isPaused, hasStarted, food, score, onScoreChange, generateFood]);

  useEffect(() => {
    const speed = Math.max(40, BASE_SPEED - Math.floor(score / 50) * 15);
    
    if (hasStarted && !isPaused && !gameOver) {
      gameLoopRef.current = window.setInterval(moveSnake, speed);
    }

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, hasStarted, isPaused, gameOver, score]);

  return (
    <div className="relative aspect-square w-full bg-black">
      {/* Grid Background */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(#0ff 1px, transparent 1px), linear-gradient(90deg, #0ff 1px, transparent 1px)',
          backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
        }}
      />
      
      {/* Game Area */}
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)` }}>
        {/* Food */}
        <div
          className="bg-[#f0f] animate-pulse"
          style={{
            gridColumnStart: food.x + 1,
            gridRowStart: food.y + 1,
            margin: '1px',
            boxShadow: '0 0 10px #f0f'
          }}
        />
        
        {/* Snake */}
        {snake.map((segment, index) => {
          const isHead = index === 0;
          return (
            <div
              key={`${segment.x}-${segment.y}-${index}`}
              className={`${
                isHead 
                  ? 'bg-[#fff] z-10' 
                  : 'bg-[#0ff]'
              }`}
              style={{
                gridColumnStart: segment.x + 1,
                gridRowStart: segment.y + 1,
                margin: '1px',
                boxShadow: isHead ? '0 0 10px #fff' : 'none'
              }}
            />
          );
        })}
      </div>

      {/* Overlays */}
      {(!hasStarted || gameOver || isPaused) && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 border-4 border-[#f0f] m-2">
          {!hasStarted && !gameOver && (
            <div className="text-center screen-tear">
              <h2 className="text-2xl font-digital text-[#0ff] mb-4 bg-[#f0f] text-black px-2 py-1 inline-block">AWAITING_INPUT</h2>
              <p className="text-[#f0f] text-lg animate-pulse font-bold">PRESS ANY KEY</p>
            </div>
          )}
          
          {isPaused && !gameOver && hasStarted && (
            <div className="text-center screen-tear">
              <h2 className="text-2xl font-digital text-[#f0f] mb-4 bg-[#0ff] text-black px-2 py-1 inline-block">SYS.PAUSED</h2>
              <p className="text-[#0ff] text-lg animate-pulse font-bold">SPACE TO RESUME</p>
            </div>
          )}

          {gameOver && (
            <div className="text-center">
              <h2 data-text="CRITICAL_FAIL" className="text-3xl md:text-4xl font-digital text-[#f0f] mb-6 glitch-text">CRITICAL_FAIL</h2>
              <p className="text-2xl text-[#0ff] mb-8 font-bold bg-[#f0f] text-black px-4 py-1 inline-block">MEM_DUMP: {score}</p>
              <br />
              <button
                onClick={resetGame}
                className="px-6 py-3 bg-black border-4 border-[#0ff] text-[#0ff] font-digital text-sm hover:bg-[#0ff] hover:text-black transition-none shadow-[4px_4px_0_#f0f] active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                REBOOT_SEQ
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
