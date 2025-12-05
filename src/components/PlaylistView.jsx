import React, { useState, useEffect } from 'react';
import { Plus, X, Music2, Play, Trash2, Edit2, Check } from 'lucide-react';
import playlistService from '../services/playlistService';

function PlaylistView({ tracks, playTrack, onPlaylistsChange }) {
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddTracksModal, setShowAddTracksModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDescription, setNewPlaylistDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingPlaylist, setEditingPlaylist] = useState(null);

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      const response = await playlistService.getMyPlaylists();
      setPlaylists(response.data);
      if (onPlaylistsChange) {
        onPlaylistsChange(response.data);
      }
    } catch (error) {
      console.error('Error fetching playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const createPlaylist = async () => {
    if (!newPlaylistName.trim()) return;

    try {
      await playlistService.createPlaylist({
        name: newPlaylistName,
        description: newPlaylistDescription,
        isPublic,
      });
      
      setNewPlaylistName('');
      setNewPlaylistDescription('');
      setIsPublic(false);
      setShowCreateModal(false);
      fetchPlaylists();
    } catch (error) {
      console.error('Error creating playlist:', error);
      alert('Failed to create playlist');
    }
  };

  const deletePlaylist = async (playlistId) => {
    if (!window.confirm('Are you sure you want to delete this playlist?')) return;

    try {
      await playlistService.deletePlaylist(playlistId);
      setPlaylists(playlists.filter(p => p._id !== playlistId));
      if (selectedPlaylist?._id === playlistId) {
        setSelectedPlaylist(null);
      }
    } catch (error) {
      console.error('Error deleting playlist:', error);
      alert('Failed to delete playlist');
    }
  };

  const addTrackToPlaylist = async (track) => {
    if (!selectedPlaylist) return;

    try {
      await playlistService.addTrack(selectedPlaylist._id, track._id);
      
      // Refresh selected playlist
      const response = await playlistService.getPlaylist(selectedPlaylist._id);
      setSelectedPlaylist(response.data);
      
      // Update playlists list
      setPlaylists(playlists.map(p => 
        p._id === selectedPlaylist._id ? response.data : p
      ));
      
      setShowAddTracksModal(false);
    } catch (error) {
      console.error('Error adding track:', error);
      alert(error.response?.data?.message || 'Failed to add track');
    }
  };

  const removeTrackFromPlaylist = async (trackId) => {
    if (!selectedPlaylist) return;

    try {
      await playlistService.removeTrack(selectedPlaylist._id, trackId);
      
      // Update selected playlist
      setSelectedPlaylist({
        ...selectedPlaylist,
        tracks: selectedPlaylist.tracks.filter(t => t._id !== trackId)
      });
      
      // Update playlists list
      setPlaylists(playlists.map(p => 
        p._id === selectedPlaylist._id 
          ? { ...p, tracks: p.tracks.filter(t => t._id !== trackId) }
          : p
      ));
    } catch (error) {
      console.error('Error removing track:', error);
      alert('Failed to remove track');
    }
  };

  const updatePlaylist = async () => {
    if (!editingPlaylist || !editingPlaylist.name.trim()) return;

    try {
      await playlistService.updatePlaylist(editingPlaylist._id, {
        name: editingPlaylist.name,
        description: editingPlaylist.description,
        isPublic: editingPlaylist.isPublic,
      });
      
      setPlaylists(playlists.map(p => 
        p._id === editingPlaylist._id ? editingPlaylist : p
      ));
      
      if (selectedPlaylist?._id === editingPlaylist._id) {
        setSelectedPlaylist(editingPlaylist);
      }
      
      setEditingPlaylist(null);
    } catch (error) {
      console.error('Error updating playlist:', error);
      alert('Failed to update playlist');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="h-full">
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

      {playlists.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <Music2 className="w-16 h-16 mb-4" />
          <p className="text-xl">No playlists yet</p>
          <p className="text-sm mt-2">Create your first playlist to get started</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {playlists.map(playlist => (
              <div
                key={playlist._id}
                className="bg-white/10 p-4 rounded-lg hover:bg-white/20 transition cursor-pointer group relative"
                onClick={() => setSelectedPlaylist(playlist)}
              >
                <div className="aspect-square bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg mb-3 flex items-center justify-center relative">
                  <Music2 className="w-12 h-12" />
                  {playlist.isPublic && (
                    <span className="absolute top-2 right-2 bg-green-500 text-xs px-2 py-1 rounded-full">
                      Public
                    </span>
                  )}
                </div>
                <h3 className="font-semibold truncate">{playlist.name}</h3>
                <p className="text-sm text-gray-400">{playlist.tracks?.length || 0} songs</p>
                
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingPlaylist({ ...playlist });
                    }}
                    className="p-2 bg-blue-600 rounded-full hover:bg-blue-700"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePlaylist(playlist._id);
                    }}
                    className="p-2 bg-red-600 rounded-full hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {selectedPlaylist && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-2xl font-bold">{selectedPlaylist.name}</h3>
                  <p className="text-gray-400">{selectedPlaylist.description}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {selectedPlaylist.tracks?.length || 0} songs
                    {selectedPlaylist.isPublic && ' • Public'}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddTracksModal(true)}
                  className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-full transition"
                >
                  Add Songs
                </button>
              </div>

              {!selectedPlaylist.tracks || selectedPlaylist.tracks.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <p>No songs in this playlist</p>
                  <button
                    onClick={() => setShowAddTracksModal(true)}
                    className="mt-4 text-purple-400 hover:text-purple-300"
                  >
                    Add some songs
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedPlaylist.tracks.map((track, index) => (
                    <div
                      key={track._id || index}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/10 transition group"
                    >
                      <button
                        onClick={() => playTrack(track)}
                        className="p-2 hover:scale-110 transition"
                      >
                        <Play className="w-5 h-5" />
                      </button>
                      <img src={track.coverUrl} alt={track.title} className="w-12 h-12 rounded object-cover" />
                      <div className="flex-1">
                        <h4 className="font-semibold">{track.title}</h4>
                        <p className="text-sm text-gray-400">{track.artist}</p>
                      </div>
                      <button
                        onClick={() => removeTrackFromPlaylist(track._id)}
                        className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-600 rounded-full transition"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Create New Playlist</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Playlist Name</label>
                <input
                  type="text"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="My Awesome Playlist"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Description (Optional)</label>
                <textarea
                  value={newPlaylistDescription}
                  onChange={(e) => setNewPlaylistDescription(e.target.value)}
                  placeholder="Describe your playlist..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows="3"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="isPublic" className="text-sm">Make this playlist public</label>
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewPlaylistName('');
                  setNewPlaylistDescription('');
                  setIsPublic(false);
                }}
                className="px-4 py-2 rounded-lg hover:bg-white/10 transition"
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

      {/* Edit Playlist Modal */}
      {editingPlaylist && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Edit Playlist</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Playlist Name</label>
                <input
                  type="text"
                  value={editingPlaylist.name}
                  onChange={(e) => setEditingPlaylist({ ...editingPlaylist, name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={editingPlaylist.description}
                  onChange={(e) => setEditingPlaylist({ ...editingPlaylist, description: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows="3"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="editIsPublic"
                  checked={editingPlaylist.isPublic}
                  onChange={(e) => setEditingPlaylist({ ...editingPlaylist, isPublic: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="editIsPublic" className="text-sm">Make this playlist public</label>
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-6">
              <button
                onClick={() => setEditingPlaylist(null)}
                className="px-4 py-2 rounded-lg hover:bg-white/10 transition"
              >
                Cancel
              </button>
              <button
                onClick={updatePlaylist}
                className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Tracks Modal */}
      {showAddTracksModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 p-6 rounded-lg w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Add Songs</h3>
              <button onClick={() => setShowAddTracksModal(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-2">
              {tracks.map(track => {
                const isInPlaylist = selectedPlaylist?.tracks?.some(t => t._id === track._id);
                return (
                  <div
                    key={track._id}
                    className={`flex items-center gap-3 p-2 rounded-lg transition ${
                      isInPlaylist 
                        ? 'bg-green-500/20 cursor-not-allowed' 
                        : 'hover:bg-white/10 cursor-pointer'
                    }`}
                    onClick={() => !isInPlaylist && addTrackToPlaylist(track)}
                  >
                    <img src={track.coverUrl} alt={track.title} className="w-10 h-10 rounded object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{track.title}</p>
                      <p className="text-xs text-gray-400 truncate">{track.artist}</p>
                    </div>
                    {isInPlaylist ? (
                      <Check className="w-5 h-5 text-green-500" />
                    ) : (
                      <Plus className="w-5 h-5 text-purple-400" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PlaylistView;