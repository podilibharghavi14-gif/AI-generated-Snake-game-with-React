import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "DATA_CORRUPTION.WAV",
    artist: "SYS.ADMIN",
    url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
    duration: "2:34"
  },
  {
    id: 2,
    title: "BUFFER_OVERFLOW.MP3",
    artist: "NULL_POINTER",
    url: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8b817b702.mp3?filename=electronic-rock-king-around-here-15045.mp3",
    duration: "3:15"
  },
  {
    id: 3,
    title: "KERNEL_PANIC.FLAC",
    artist: "ROOTKIT",
    url: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_822a0133df.mp3?filename=night-city-125815.mp3",
    duration: "2:45"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    handleNext();
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    setProgress(newProgress);
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (newProgress / 100) * audioRef.current.duration;
    }
  };

  return (
    <div className="bg-black border-glitch p-6 relative overflow-hidden font-mono">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />

      <div className="flex items-center justify-between mb-6 border-b-2 border-[#f0f] pb-2">
        <div className="flex items-center gap-2 text-[#0ff]">
          <Terminal size={20} className={isPlaying ? "animate-pulse" : ""} />
          <span className="text-lg font-bold tracking-widest uppercase">AUDIO_SUBSYSTEM</span>
        </div>
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="text-[#f0f] hover:text-[#0ff] hover:bg-[#f0f] hover:text-black p-1 transition-none"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      <div className="mb-6">
        <div className="bg-black border-2 border-[#0ff] p-4 mb-4 relative">
          <div className="absolute top-0 right-0 bg-[#0ff] text-black text-xs px-1 font-bold">ACTIVE_STREAM</div>
          <h3 className="text-xl font-bold text-[#f0f] mb-1 truncate">{currentTrack.title}</h3>
          <p className="text-sm text-[#0ff] truncate">SRC: {currentTrack.artist}</p>
          
          {/* Raw Visualizer */}
          <div className="flex items-end justify-between gap-1 h-16 w-full mt-4 border-t border-[#0ff]/30 pt-2">
            {[...Array(16)].map((_, i) => (
              <div 
                key={i} 
                className={`w-full bg-[#f0f] transition-none ${isPlaying ? 'animate-pulse' : 'h-1'}`}
                style={{ 
                  height: isPlaying ? `${Math.max(10, Math.random() * 100)}%` : '4px',
                  opacity: isPlaying ? Math.random() * 0.5 + 0.5 : 0.3
                }}
              ></div>
            ))}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-[#0ff] mb-1 font-bold">
          <span>{Math.floor((progress / 100) * (audioRef.current?.duration || 0) / 60) || 0}:{(Math.floor((progress / 100) * (audioRef.current?.duration || 0) % 60) || 0).toString().padStart(2, '0')}</span>
          <span>{currentTrack.duration}</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={progress || 0}
          onChange={handleSeek}
          className="w-full h-4 bg-black border-2 border-[#f0f] appearance-none cursor-pointer accent-[#0ff] rounded-none"
          style={{
            background: `linear-gradient(to right, #0ff ${progress}%, #000 ${progress}%)`
          }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4 border-2 border-[#0ff] p-2 bg-[#0ff]/10">
        <button 
          onClick={handlePrev}
          className="text-[#0ff] hover:bg-[#0ff] hover:text-black p-2 transition-none border border-transparent hover:border-black"
        >
          <SkipBack size={24} fill="currentColor" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="flex-1 flex items-center justify-center bg-[#f0f] text-black py-2 font-bold text-lg hover:bg-[#0ff] transition-none border-2 border-transparent hover:border-black"
        >
          {isPlaying ? (
            <><Pause size={20} fill="currentColor" className="mr-2" /> HALT</>
          ) : (
            <><Play size={20} fill="currentColor" className="mr-2" /> EXECUTE</>
          )}
        </button>
        
        <button 
          onClick={handleNext}
          className="text-[#0ff] hover:bg-[#0ff] hover:text-black p-2 transition-none border border-transparent hover:border-black"
        >
          <SkipForward size={24} fill="currentColor" />
        </button>
      </div>
      
      {/* Track List */}
      <div className="mt-6">
        <div className="text-sm text-[#f0f] font-bold mb-2 bg-[#0ff] text-black inline-block px-2">INDEX //</div>
        <div className="space-y-1">
          {TRACKS.map((track, idx) => (
            <button
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(idx);
                setIsPlaying(true);
              }}
              className={`w-full flex items-center justify-between p-2 transition-none text-left border-l-4 ${
                idx === currentTrackIndex 
                  ? 'bg-[#f0f]/20 text-[#0ff] border-[#0ff]' 
                  : 'hover:bg-[#0ff]/20 text-[#f0f] border-transparent hover:border-[#f0f]'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="text-xs opacity-70 w-4">0{idx + 1}</span>
                <span className="text-sm truncate font-bold">{track.title}</span>
              </div>
              {idx === currentTrackIndex && isPlaying && (
                <span className="text-xs animate-pulse bg-[#0ff] text-black px-1">RUNNING</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
