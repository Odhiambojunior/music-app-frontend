import api from './api';

const playlistService = {
  // Get all public playlists
  getAllPlaylists: async () => {
    const response = await api.get('/playlists');
    return response.data;
  },

  // Get user's playlists
  getMyPlaylists: async () => {
    const response = await api.get('/playlists/my');
    return response.data;
  },

  // Get single playlist
  getPlaylist: async (id) => {
    const response = await api.get(`/playlists/${id}`);
    return response.data;
  },

  // Create playlist
  createPlaylist: async (playlistData) => {
    const response = await api.post('/playlists', playlistData);
    return response.data;
  },

  // Update playlist
  updatePlaylist: async (id, playlistData) => {
    const response = await api.put(`/playlists/${id}`, playlistData);
    return response.data;
  },

  // Delete playlist
  deletePlaylist: async (id) => {
    const response = await api.delete(`/playlists/${id}`);
    return response.data;
  },

  // Add track to playlist
  addTrack: async (playlistId, trackId) => {
    const response = await api.put(`/playlists/${playlistId}/tracks/${trackId}`);
    return response.data;
  },

  // Remove track from playlist
  removeTrack: async (playlistId, trackId) => {
    const response = await api.delete(`/playlists/${playlistId}/tracks/${trackId}`);
    return response.data;
  },
};

export default playlistService;