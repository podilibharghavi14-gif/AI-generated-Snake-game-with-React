import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-[#0ff] flex flex-col items-center justify-center p-4 font-mono relative overflow-hidden">
      <div className="scanlines"></div>
      <div className="static-noise"></div>

      <header className="mb-8 text-center z-10 screen-tear">
        <h1 data-text="SYS.ENTITY: OUROBOROS" className="text-2xl md:text-4xl font-digital text-[#0ff] mb-2 glitch-text">
          SYS.ENTITY: OUROBOROS
        </h1>
        <div className="mt-4">
          <span className="text-[#f0f] tracking-widest uppercase text-lg font-bold bg-[#0ff] text-black inline-block px-4 py-1 border-2 border-[#f0f]">
            [STATUS: ONLINE] // SECTOR_7G
          </span>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-12 w-full max-w-6xl z-10 items-center lg:items-start justify-center">
        
        {/* Game Section */}
        <div className="flex-1 w-full max-w-2xl flex flex-col items-center">
          <div className="w-full flex justify-between items-end mb-2 px-2 border-b-4 border-[#f0f] pb-2">
            <div className="text-xl md:text-2xl font-digital text-[#0ff] drop-shadow-[2px_2px_0_#f0f]">
              MEM_ALLOC: {score}B
            </div>
            <div className="text-sm text-[#f0f] uppercase tracking-widest font-bold bg-black px-2">
              INPUT_REQ: [W,A,S,D]
            </div>
          </div>
          
          <div className="p-2 bg-black border-glitch w-full max-w-[500px] relative mt-4">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#0ff] opacity-50 animate-pulse mix-blend-screen"></div>
            <div className="bg-black overflow-hidden relative border-2 border-[#f0f]">
              <SnakeGame onScoreChange={setScore} />
            </div>
          </div>
        </div>

        {/* Music Player Section */}
        <div className="w-full lg:w-96 flex-shrink-0 mt-8 lg:mt-0">
          <MusicPlayer />
        </div>

      </div>
    </div>
  );
}
