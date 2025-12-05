import api from './api';

const uploadService = {
  // Upload audio file
  uploadAudio: async (file, onProgress) => {
    const formData = new FormData();
    formData.append('audio', file);

    const response = await api.post('/upload/audio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        if (onProgress) {
          onProgress(percentCompleted);
        }
      },
    });

    return response.data;
  },

  // Upload cover image
  uploadCover: async (file) => {
    const formData = new FormData();
    formData.append('cover', file);

    const response = await api.post('/upload/cover', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },
};

export default uploadService;