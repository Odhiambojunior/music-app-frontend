import React, { useState, useRef, useEffect } from 'react';
import StatsView from './StatsView';
import PlaylistView from './PlaylistView';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Shuffle, Heart, Music, Search, Home, Library, Upload, List, X, Settings, Menu, Headphones, LogOut, Trash2, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import trackService from '../services/trackService';
import playlistService from '../services/playlistService';
import uploadService from '../services/uploadService';

const themes = {
  dark: {
    bg: 'from-purple-900 via-blue-900 to-black',
    sidebar: 'bg-black/40',
    card: 'bg-white/10',
    cardHover: 'hover:bg-white/20',
    text: 'text-white',
    textSecondary: 'text-gray-400',
    accent: 'bg-purple-600',
    accentHover: 'hover:bg-purple-700',
  }
};

function IntegratedMusicPlayer() {
  const { user, logout } = useAuth();
  const [tracks, setTracks] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [activeView, setActiveView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedSongs, setLikedSongs] = useState([]);
  const [queue, setQueue] = useState([]);
  const [showQueue, setShowQueue] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [currentTheme] = useState('dark');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [playlists, setPlaylists] = useState([]);

  const audioRef = useRef(null);
  const fileInputRef = useRef(null);
  const theme = themes[currentTheme];

  useEffect(() => {
    fetchTracks();
    fetchLikedTracks();
    fetchPlaylists();
  }, []);

  const fetchTracks = async () => {
    try {
      setLoading(true);
      const response = await trackService.getAllTracks();
      setTracks(response.data);
      if (response.data.length > 0 && !currentTrack) {
        setCurrentTrack(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching tracks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLikedTracks = async () => {
    try {
      const response = await trackService.getLikedTracks();
      setLikedSongs(response.data.map(track => track._id));
    } catch (error) {
      console.error('Error fetching liked tracks:', error);
    }
  };

  const fetchPlaylists = async () => {
    try {
      const response = await playlistService.getMyPlaylists();
      setPlaylists(response.data);
    } catch (error) {
      console.error('Error fetching playlists:', error);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => {
    if (!currentTrack) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
      if (currentTrack._id) {
        trackService.incrementPlays(currentTrack._id).catch(console.error);
      }
    }
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    if (queue.length > 0) {
      const nextTrack = queue[0];
      setQueue(queue.slice(1));
      setCurrentTrack(nextTrack);
      setIsPlaying(true);
      return;
    }

    const currentIndex = tracks.findIndex(t => t._id === currentTrack?._id);
    let nextIndex = isShuffle
      ? Math.floor(Math.random() * tracks.length)
      : (currentIndex + 1) % tracks.length;

    setCurrentTrack(tracks[nextIndex]);
    setIsPlaying(true);
  };

  const playPrevious = () => {
    const currentIndex = tracks.findIndex(t => t._id === currentTrack?._id);
    const prevIndex = currentIndex === 0 ? tracks.length - 1 : currentIndex - 1;
    setCurrentTrack(tracks[prevIndex]);
    setIsPlaying(true);
  };

  const playTrack = (track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const toggleLike = async (trackId) => {
    try {
      await trackService.toggleLike(trackId);
      setLikedSongs(prev =>
        prev.includes(trackId)
          ? prev.filter(id => id !== trackId)
          : [...prev, trackId]
      );
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      audioRef.current.volume = volume;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const addToQueue = (track) => {
    setQueue(prev => [...prev, track]);
  };

  const removeFromQueue = (index) => {
    setQueue(prev => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    const file = files[0];

    try {
      const audioData = await uploadService.uploadAudio(file, (progress) => {
        setUploadProgress(progress);
      });

      const trackData = {
        title: file.name.replace(/\.[^/.]+$/, ''),
        artist: user.name,
        album: 'Uploaded',
        duration: Math.floor(audioData.duration || 0),
        audioUrl: audioData.url,
        genre: 'Other'
      };

      await trackService.createTrack(trackData);

      await fetchTracks();

      setShowUploadModal(false);
      setUploadProgress(0);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsUploading(false);
    }
  };

  const deleteTrack = async (trackId) => {
    if (!window.confirm('Are you sure you want to delete this track?')) return;

    try {
      await trackService.deleteTrack(trackId);
      setTracks(tracks.filter(t => t._id !== trackId));
      if (currentTrack?._id === trackId) {
        setCurrentTrack(tracks[0]);
      }
    } catch (error) {
      console.error('Error deleting track:', error);
      alert('Failed to delete track');
    }
  };

  const filteredTracks = tracks.filter(track =>
    track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    track.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    if (isPlaying && currentTrack && audioRef.current) {
      audioRef.current.play();
    }
  }, [currentTrack]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          playNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          playPrevious();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying, currentTrack, tracks]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-xl">Loading tracks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen bg-gradient-to-br ${theme.bg} ${theme.text} transition-colors duration-500`}>
      {currentTrack && (
        <audio
          ref={audioRef}
          src={currentTrack.audioUrl}
          onTimeUpdate={() => setCurrentTime(audioRef.current.currentTime)}
          onLoadedMetadata={() => setDuration(audioRef.current.duration)}
          onEnded={() => {
            if (isRepeat) {
              audioRef.current.currentTime = 0;
              audioRef.current.play();
            } else {
              playNext();
            }
          }}
        />
      )}

      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <div className={`${isSidebarOpen ? 'w-64' : 'w-0'} ${theme.sidebar} backdrop-blur-lg transition-all duration-300 overflow-hidden`}>

          {/* FIXED SYNTAX HERE */}
          <button
            onClick={() => setIsSidebarOpen('playlists')}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeView === 'playlists' ? theme.accent : theme.cardHover
            }`}
          >
            <Music className="w-5 h-5" />
            <span>Playlists</span>
          </button>

          <div className="p-6 flex flex-col h-full">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <Headphones className="w-8 h-8 text-purple-400" />
                <h1 className="text-2xl font-bold">MusicApp</h1>
              </div>
            </div>

            <div className="mb-4 p-3 bg-white/5 rounded-lg">
              <p className="text-sm text-gray-400">Logged in as</p>
              <p className="font-semibold truncate">{user?.name}</p>
            </div>

            <nav className="flex flex-col gap-2 flex-1">
              <button
                onClick={() => setActiveView('home')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  activeView === 'home' ? theme.accent : theme.cardHover
                }`}
              >
                <Home className="w-5 h-5" />
                <span>Home</span>
              </button>

              <button
                onClick={() => setActiveView('search')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  activeView === 'search' ? theme.accent : theme.cardHover
                }`}
              >
                <Search className="w-5 h-5" />
                <span>Search</span>
              </button>

              <button
                onClick={() => setActiveView('library')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  activeView === 'library' ? theme.accent : theme.cardHover
                }`}
              >
                <Library className="w-5 h-5" />
                <span>Library</span>
              </button>

              <button
  onClick={() => setActiveView('playlists')}
  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
    activeView === 'playlists' ? theme.accent : theme.cardHover
  }`}
>
  <Music className="w-5 h-5" />
  <span>Playlists</span>
</button>

        <button
  onClick={() => setActiveView('stats')}
  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
    activeView === 'stats' ? theme.accent : theme.cardHover
  }`}
>
  <TrendingUp className="w-5 h-5" />
  <span>Stats</span>
</button>

              <button
                onClick={() => setShowUploadModal(true)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${theme.cardHover}`}
              >
                <Upload className="w-5 h-5" />
                <span>Upload</span>
              </button>
            </nav>

            <button
              onClick={logout}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${theme.cardHover} text-red-400`}
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 md:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>

            <h2 className="text-2xl md:text-3xl font-bold">
              {activeView === 'home'
                ? 'All Tracks'
                : activeView === 'search'
                ? 'Search'
                
                : 'Library'}
            </h2>

            {activeView === 'playlists' && (
                    <PlaylistView tracks={tracks} playTrack={playTrack} />
               )}

            <button
              onClick={() => setShowQueue(!showQueue)}
              className={`flex items-center gap-2 ${theme.card} ${theme.cardHover} px-4 py-2 rounded-full transition`}
            >
              <List className="w-5 h-5" />
              <span className="hidden md:inline">Queue ({queue.length})</span>
            </button>
          </div>

          {activeView === 'search' && (
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search songs, artists..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full ${theme.card} rounded-full py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-purple-500 ${theme.text}`}
                />
              </div>
            </div>
          )}

          {activeView === 'playlists' && (
  <PlaylistView tracks={filteredTracks} playTrack={playTrack} />
)}

{activeView === 'stats' && (
  <StatsView />
)}

{/* Only show track list on home, search, or library views */}
{(activeView === 'home' || activeView === 'search' || activeView === 'library') && (
   <div className="grid grid-cols-1 gap-2">
    { /* Your existing track list code here */}
     </div>
)}

          {filteredTracks.length === 0 ? (
            <div className="text-center py-16">
              <Music className="w-16 h-16 mx-auto mb-4 text-gray-500" />
              <p className="text-xl text-gray-400">No tracks yet</p>
              <button
                onClick={() => setShowUploadModal(true)}
                className="mt-4 bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-full transition"
              >
                Upload Your First Track
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {filteredTracks.map(track => (
                <div
                  key={track._id}
                  className={`flex items-center gap-3 md:gap-4 p-2 md:p-3 rounded-lg transition cursor-pointer group ${
                    currentTrack?._id === track._id
                      ? `${theme.card} opacity-100`
                      : `${theme.cardHover}`
                  }`}
                >
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-12 h-12 md:w-14 md:h-14 rounded object-cover"
                    onClick={() => playTrack(track)}
                  />

                  <div
                    className="flex-1 min-w-0"
                    onClick={() => playTrack(track)}
                  >
                    <h3 className="font-semibold truncate">{track.title}</h3>
                    <p className={`text-sm ${theme.textSecondary} truncate`}>
                      {track.artist}
                    </p>
                  </div>

                  <span
                    className={`text-sm ${theme.textSecondary} hidden md:block`}
                  >
                    {formatTime(track.duration)}
                  </span>

                  <button
                    onClick={() => addToQueue(track)}
                    className="p-2 opacity-0 group-hover:opacity-100 transition"
                  >
                    <List className="w-5 h-5 text-gray-400 hover:text-white" />
                  </button>

                  <button
                    onClick={() => toggleLike(track._id)}
                    className="p-2 hover:scale-110 transition"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        likedSongs.includes(track._id)
                          ? 'fill-red-500 text-red-500'
                          : 'text-gray-400'
                      }`}
                    />
                  </button>

                  {track.uploadedBy === user?._id && (
                    <button
                      onClick={() => deleteTrack(track._id)}
                      className="p-2 opacity-0 group-hover:opacity-100 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Queue Sidebar */}
        {showQueue && (
          <div
            className={`w-80 ${theme.sidebar} backdrop-blur-lg p-6 border-l border-white/10 overflow-y-auto`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Queue</h3>
              <button onClick={() => setShowQueue(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {currentTrack && (
              <div className="mb-6">
                <p className={`text-sm ${theme.textSecondary} mb-2`}>
                  Now Playing
                </p>
                <div
                  className={`flex items-center gap-3 ${theme.accent} bg-opacity-30 p-3 rounded-lg`}
                >
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                    className="w-12 h-12 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">
                      {currentTrack.title}
                    </p>
                    <p
                      className={`text-sm ${theme.textSecondary} truncate`}
                    >
                      {currentTrack.artist}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <p className={`text-sm ${theme.textSecondary} mb-2`}>Up Next</p>

              {queue.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Queue is empty
                </p>
              ) : (
                <div className="space-y-2">
                  {queue.map((track, index) => (
                    <div
                      key={`${track._id}-${index}`}
                      className={`flex items-center gap-2 ${theme.card} p-2 rounded-lg group`}
                    >
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-10 h-10 rounded object-cover"
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {track.title}
                        </p>
                        <p
                          className={`text-xs ${theme.textSecondary} truncate`}
                        >
                          {track.artist}
                        </p>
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
        )}
      </div>

      {/* Player Bar */}
      {currentTrack && (
        <div
          className={`${theme.sidebar} backdrop-blur-lg border-t border-white/10 p-3 md:p-4`}
        >
          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-2 md:gap-3 w-48 md:w-64">
              <img
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                className="w-12 h-12 md:w-14 md:h-14 rounded object-cover"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold truncate text-sm md:text-base">
                  {currentTrack.title}
                </h4>
                <p
                  className={`text-xs md:text-sm ${theme.textSecondary} truncate`}
                >
                  {currentTrack.artist}
                </p>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-1 md:gap-2">
              <div className="flex items-center gap-2 md:gap-4">
                <button
                  onClick={() => setIsShuffle(!isShuffle)}
                  className={`p-2 rounded-full transition hidden md:block ${
                    isShuffle ? 'text-purple-400' : 'text-gray-400'
                  }`}
                >
                  <Shuffle className="w-5 h-5" />
                </button>

                <button
                  onClick={playPrevious}
                  className="p-1 md:p-2 hover:scale-110 transition"
                >
                  <SkipBack className="w-5 h-5 md:w-6 md:h-6" />
                </button>

                <button
                  onClick={togglePlay}
                  className="bg-white text-black rounded-full p-2 md:p-3 hover:scale-105 transition"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 md:w-6 md:h-6" />
                  ) : (
                    <Play className="w-5 h-5 md:w-6 md:h-6 ml-1" />
                  )}
                </button>

                <button
                  onClick={playNext}
                  className="p-1 md:p-2 hover:scale-110 transition"
                >
                  <SkipForward className="w-5 h-5 md:w-6 md:h-6" />
                </button>

                <button
                  onClick={() => setIsRepeat(!isRepeat)}
                  className={`p-2 rounded-full transition hidden md:block ${
                    isRepeat ? 'text-purple-400' : 'text-gray-400'
                  }`}
                >
                  <Repeat className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2 w-full max-w-2xl">
                <span
                  className={`text-xs ${theme.textSecondary} w-8 md:w-10 text-right`}
                >
                  {formatTime(currentTime)}
                </span>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={(currentTime / duration) * 100 || 0}
                  onChange={(e) => {
                    const seekTime = (e.target.value / 100) * duration;
                    audioRef.current.currentTime = seekTime;
                    setCurrentTime(seekTime);
                  }}
                  className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${
                      (currentTime / duration) * 100
                    }%, #4b5563 ${(currentTime / duration) * 100}%, #4b5563 100%)`,
                  }}
                />

                <span
                  className={`text-xs ${theme.textSecondary} w-8 md:w-10`}
                >
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-24 md:w-32">
              <button
                onClick={toggleMute}
                className="p-2 hover:scale-110 transition"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 md:w-5 md:h-5" />
                ) : (
                  <Volume2 className="w-4 h-4 md:w-5 md:h-5" />
                )}
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume * 100}
                onChange={(e) => {
                  const newVolume = e.target.value / 100;
                  setVolume(newVolume);
                  setIsMuted(false);
                }}
                className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer hidden md:block"
                style={{
                  background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${
                    isMuted ? 0 : volume * 100
                  }%, #4b5563 ${
                    isMuted ? 0 : volume * 100
                  }%, #4b5563 100%)`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 p-8 rounded-lg w-full max-w-md">
            <h3 className="text-2xl font-bold mb-4">Upload Music</h3>

            {isUploading ? (
              <div className="text-center py-8">
                <div className="mb-4">
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="mt-2 text-sm text-gray-400">
                    {uploadProgress}% uploaded
                  </p>
                </div>
                <p>Uploading your track...</p>
              </div>
            ) : (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current.click()}
                  className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-purple-500 transition"
                >
                  <Upload className="w-12 h-12 mx-auto mb-3 text-purple-400" />
                  <p className="mb-2">Click to select an audio file</p>
                  <p className="text-sm text-gray-400">
                    MP3, WAV, OGG, M4A (Max 10MB)
                  </p>
                </div>

                <button
                  onClick={() => setShowUploadModal(false)}
                  className="w-full mt-4 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default IntegratedMusicPlayer;
