import api from './api';

const trackService = {
  // Get all tracks
  getAllTracks: async (params = {}) => {
    const response = await api.get('/tracks', { params });
    return response.data;
  },

  // Get single track
  getTrack: async (id) => {
    const response = await api.get(`/tracks/${id}`);
    return response.data;
  },

  // Create track
  createTrack: async (trackData) => {
    const response = await api.post('/tracks', trackData);
    return response.data;
  },

  // Update track
  updateTrack: async (id, trackData) => {
    const response = await api.put(`/tracks/${id}`, trackData);
    return response.data;
  },

  // Delete track
  deleteTrack: async (id) => {
    const response = await api.delete(`/tracks/${id}`);
    return response.data;
  },

  // Increment plays
  incrementPlays: async (id) => {
    const response = await api.put(`/tracks/${id}/play`);
    return response.data;
  },

  // Toggle like
  toggleLike: async (id) => {
    const response = await api.put(`/tracks/${id}/like`);
    return response.data;
  },

  // Get liked tracks
  getLikedTracks: async () => {
    const response = await api.get('/tracks/liked');
    return response.data;
  },
};

export default trackService;