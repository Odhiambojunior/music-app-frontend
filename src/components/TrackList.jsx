import React from 'react';
import { Heart } from 'lucide-react';

function TrackList({ tracks, currentTrack, playTrack, likedSongs, toggleLike, formatTime }) {
  return (
    <div className="grid grid-cols-1 gap-2">
      {tracks.map(track => (
        <div
          key={track.id}
          className={`flex items-center gap-4 p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition cursor-pointer ${
            currentTrack.id === track.id ? 'bg-white bg-opacity-20' : ''
          }`}
          onClick={() => playTrack(track)}
        >
          <img src={track.cover} alt={track.title} className="w-14 h-14 rounded object-cover" />
          <div className="flex-1">
            <h3 className="font-semibold">{track.title}</h3>
            <p className="text-sm text-gray-400">{track.artist}</p>
          </div>
          <span className="text-sm text-gray-400">{formatTime(track.duration)}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(track.id);
            }}
            className="p-2 hover:scale-110 transition"
          >
            <Heart
              className={`w-5 h-5 ${
                likedSongs.includes(track.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'
              }`}
            />
          </button>
        </div>
      ))}
    </div>
  );
}

export default TrackList;