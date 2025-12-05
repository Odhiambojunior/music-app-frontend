import React from 'react';
import { X, GripVertical } from 'lucide-react';

function Queue({ queue, currentTrack, removeFromQueue, reorderQueue }) {
  return (
    <div className="w-80 bg-black bg-opacity-40 backdrop-blur-lg p-6 border-l border-white border-opacity-10 overflow-y-auto">
      <h3 className="text-xl font-bold mb-4">Queue</h3>
      
      {/* Now Playing */}
      {currentTrack && (
        <div className="mb-6">
          <p className="text-sm text-gray-400 mb-2">Now Playing</p>
          <div className="flex items-center gap-3 bg-purple-600 bg-opacity-30 p-3 rounded-lg">
            <img 
              src={currentTrack.cover} 
              alt={currentTrack.title} 
              className="w-12 h-12 rounded object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{currentTrack.title}</p>
              <p className="text-sm text-gray-400 truncate">{currentTrack.artist}</p>
            </div>
          </div>
        </div>
      )}

      {/* Up Next */}
      <div>
        <p className="text-sm text-gray-400 mb-2">Up Next</p>
        {queue.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Queue is empty</p>
        ) : (
          <div className="space-y-2">
            {queue.map((track, index) => (
              <div
                key={`${track.id}-${index}`}
                className="flex items-center gap-2 bg-white bg-opacity-5 p-2 rounded-lg hover:bg-opacity-10 transition group"
              >
                <GripVertical className="w-4 h-4 text-gray-500 cursor-move" />
                <img 
                  src={track.cover} 
                  alt={track.title} 
                  className="w-10 h-10 rounded object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{track.title}</p>
                  <p className="text-xs text-gray-400 truncate">{track.artist}</p>
                </div>
                <button
                  onClick={() => removeFromQueue(index)}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-600 rounded transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Queue;