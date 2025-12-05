import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat } from 'lucide-react';

function PlayerControls({ 
  isPlaying, 
  togglePlay, 
  playPrevious, 
  playNext, 
  isShuffle, 
  setIsShuffle, 
  isRepeat, 
  setIsRepeat,
  currentTime,
  duration,
  handleSeek,
  formatTime
}) {
  return (
    <div className="flex-1 flex flex-col items-center gap-2">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsShuffle(!isShuffle)}
          className={`p-2 rounded-full transition ${
            isShuffle ? 'text-purple-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Shuffle className="w-5 h-5" />
        </button>
        <button onClick={playPrevious} className="p-2 hover:scale-110 transition">
          <SkipBack className="w-6 h-6" />
        </button>
        <button
          onClick={togglePlay}
          className="bg-white text-black rounded-full p-3 hover:scale-105 transition"
        >
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
        </button>
        <button onClick={playNext} className="p-2 hover:scale-110 transition">
          <SkipForward className="w-6 h-6" />
        </button>
        <button
          onClick={() => setIsRepeat(!isRepeat)}
          className={`p-2 rounded-full transition ${
            isRepeat ? 'text-purple-400' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Repeat className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-2 w-full max-w-2xl">
        <span className="text-xs text-gray-400 w-10 text-right">{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max="100"
          value={(currentTime / duration) * 100 || 0}
          onChange={handleSeek}
          className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
          style={{
            background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${(currentTime / duration) * 100}%, #4b5563 ${(currentTime / duration) * 100}%, #4b5563 100%)`
          }}
        />
        <span className="text-xs text-gray-400 w-10">{formatTime(duration)}</span>
      </div>
    </div>
  );
}

export default PlayerControls;