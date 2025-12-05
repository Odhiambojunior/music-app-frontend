import React, { useState, useEffect } from 'react';
import { Plus, X, Music2, Play } from 'lucide-react';
import { saveToStorage, getFromStorage } from '../utils/storage';

function PlaylistManager({ tracks, playTrack }) {
  const [playlists, setPlaylists] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [showAddToPlaylist, setShowAddToPlaylist] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(null);

  // Load playlists from localStorage on mount
  useEffect(() => {
    const savedPlaylists = getFromStorage('playlists', []);
    setPlaylists(savedPlaylists);
  }, []);

  // Save playlists to localStorage whenever they change
  useEffect(() => {
    saveToStorage('playlists', playlists);
  }, [playlists]);

  const createPlaylist = () => {
    if (newPlaylistName.trim()) {
      const newPlaylist = {
        id: Date.now(),
        name: newPlaylistName,
        tracks: [],
        createdAt: new Date().toISOString()
      };
      setPlaylists([...playlists, newPlaylist]);
      setNewPlaylistName('');
      setShowCreateModal(false);
    }
  };

  const deletePlaylist = (playlistId) => {
    setPlaylists(playlists.filter(p => p.id !== playlistId));
    if (selectedPlaylist?.id === playlistId) {
      setSelectedPlaylist(null);
    }
  };

  const addTrackToPlaylist = (playlistId, track) => {
    setPlaylists(playlists.map(playlist => {
      if (playlist.id === playlistId) {
        // Check if track already exists
        if (!playlist.tracks.find(t => t.id === track.id)) {
          return { ...playlist, tracks: [...playlist.tracks, track] };
        }
      }
      return playlist;
    }));
    setShowAddToPlaylist(false);
  };

  const removeTrackFromPlaylist = (playlistId, trackId) => {
    setPlaylists(playlists.map(playlist => {
      if (playlist.id === playlistId) {
        return { ...playlist, tracks: playlist.tracks.filter(t => t.id !== trackId) };
      }
      return playlist;
    }));
  };

  return (
    <div className="h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Your Playlists</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-full transition"
        >
          <Plus className="w-5 h-5" />
          <span>Create Playlist</span>
        </button>
      </div>

      {/* Playlists Grid */}
      {playlists.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <Music2 className="w-16 h-16 mb-4" />
          <p className="text-xl">No playlists yet</p>
          <p className="text-sm mt-2">Create your first playlist to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          {playlists.map(playlist => (
            <div
              key={playlist.id}
              className="bg-white bg-opacity-10 p-4 rounded-lg hover:bg-opacity-20 transition cursor-pointer"
              onClick={() => setSelectedPlaylist(playlist)}
            >
              <div className="aspect-square bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg mb-3 flex items-center justify-center">
                <Music2 className="w-12 h-12" />
              </div>
              <h3 className="font-semibold truncate">{playlist.name}</h3>
              <p className="text-sm text-gray-400">{playlist.tracks.length} songs</p>
            </div>
          ))}
        </div>
      )}

      {/* Selected Playlist View */}
      {selectedPlaylist && (
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-2xl font-bold">{selectedPlaylist.name}</h3>
              <p className="text-gray-400">{selectedPlaylist.tracks.length} songs</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddToPlaylist(true)}
                className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-full transition"
              >
                Add Songs
              </button>
              <button
                onClick={() => deletePlaylist(selectedPlaylist.id)}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-full transition"
              >
                Delete Playlist
              </button>
            </div>
          </div>

          {selectedPlaylist.tracks.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <p>No songs in this playlist</p>
              <button
                onClick={() => setShowAddToPlaylist(true)}
                className="mt-4 text-purple-400 hover:text-purple-300"
              >
                Add some songs
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {selectedPlaylist.tracks.map(track => (
                <div
                  key={track.id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition"
                >
                  <button
                    onClick={() => playTrack(track)}
                    className="p-2 hover:scale-110 transition"
                  >
                    <Play className="w-5 h-5" />
                  </button>
                  <img src={track.cover} alt={track.title} className="w-12 h-12 rounded object-cover" />
                  <div className="flex-1">
                    <h4 className="font-semibold">{track.title}</h4>
                    <p className="text-sm text-gray-400">{track.artist}</p>
                  </div>
                  <button
                    onClick={() => removeTrackFromPlaylist(selectedPlaylist.id, track.id)}
                    className="p-2 hover:bg-red-600 rounded-full transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-lg w-96">
            <h3 className="text-xl font-bold mb-4">Create New Playlist</h3>
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Playlist name"
              className="w-full bg-white bg-opacity-10 px-4 py-2 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
              autoFocus
              onKeyPress={(e) => e.key === 'Enter' && createPlaylist()}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewPlaylistName('');
                }}
                className="px-4 py-2 rounded-lg hover:bg-white hover:bg-opacity-10 transition"
              >
                Cancel
              </button>
              <button
                onClick={createPlaylist}
                className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add to Playlist Modal */}
      {showAddToPlaylist && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-lg w-96 max-h-96 overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Add Songs</h3>
            <div className="space-y-2">
              {tracks.map(track => (
                <div
                  key={track.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white hover:bg-opacity-10 cursor-pointer"
                  onClick={() => addTrackToPlaylist(selectedPlaylist.id, track)}
                >
                  <img src={track.cover} alt={track.title} className="w-10 h-10 rounded object-cover" />
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{track.title}</p>
                    <p className="text-xs text-gray-400">{track.artist}</p>
                  </div>
                  <Plus className="w-5 h-5 text-purple-400" />
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowAddToPlaylist(false)}
              className="w-full mt-4 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PlaylistManager;