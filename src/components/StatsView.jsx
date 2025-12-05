import React, { useState, useEffect } from 'react';
import { Music, Heart, ListMusic, Play, TrendingUp, Clock } from 'lucide-react';
import trackService from '../services/trackService';
import playlistService from '../services/playlistService';

function StatsView() {
  const [stats, setStats] = useState({
    totalTracks: 0,
    totalPlaylists: 0,
    totalLiked: 0,
    totalPlays: 0,
    topTracks: [],
    recentTracks: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Fetch all data
      const [tracksRes, playlistsRes, likedRes] = await Promise.all([
        trackService.getAllTracks({ sort: 'popular' }),
        playlistService.getMyPlaylists(),
        trackService.getLikedTracks(),
      ]);

      const allTracks = tracksRes.data;
      const totalPlays = allTracks.reduce((sum, track) => sum + (track.plays || 0), 0);
      const topTracks = allTracks.slice(0, 5);
      
      setStats({
        totalTracks: allTracks.length,
        totalPlaylists: playlistsRes.data.length,
        totalLiked: likedRes.data.length,
        totalPlays,
        topTracks,
        recentTracks: allTracks.slice(0, 5),
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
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
    <div className="space-y-6">
      <h2 className="text-3xl font-bold mb-6">Your Stats</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-600 to-purple-800 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <Music className="w-8 h-8" />
            <TrendingUp className="w-5 h-5 text-purple-200" />
          </div>
          <p className="text-3xl font-bold">{stats.totalTracks}</p>
          <p className="text-sm text-purple-200">Total Tracks</p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <ListMusic className="w-8 h-8" />
            <TrendingUp className="w-5 h-5 text-blue-200" />
          </div>
          <p className="text-3xl font-bold">{stats.totalPlaylists}</p>
          <p className="text-sm text-blue-200">Playlists</p>
        </div>

        <div className="bg-gradient-to-br from-pink-600 to-pink-800 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <Heart className="w-8 h-8" />
            <TrendingUp className="w-5 h-5 text-pink-200" />
          </div>
          <p className="text-3xl font-bold">{stats.totalLiked}</p>
          <p className="text-sm text-pink-200">Liked Songs</p>
        </div>

        <div className="bg-gradient-to-br from-orange-600 to-orange-800 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <Play className="w-8 h-8" />
            <TrendingUp className="w-5 h-5 text-orange-200" />
          </div>
          <p className="text-3xl font-bold">{stats.totalPlays}</p>
          <p className="text-sm text-orange-200">Total Plays</p>
        </div>
      </div>

      {/* Top Tracks */}
      <div className="bg-white/5 p-6 rounded-lg">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-purple-400" />
          Top Tracks
        </h3>
        
        {stats.topTracks.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No tracks yet</p>
        ) : (
          <div className="space-y-3">
            {stats.topTracks.map((track, index) => (
              <div key={track._id} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg">
                <div className="w-8 h-8 flex items-center justify-center bg-purple-600 rounded-full font-bold">
                  {index + 1}
                </div>
                <img src={track.coverUrl} alt={track.title} className="w-12 h-12 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{track.title}</p>
                  <p className="text-sm text-gray-400 truncate">{track.artist}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Play className="w-4 h-4" />
                  {track.plays || 0}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Heart className="w-4 h-4" />
                  {track.likes || 0}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white/5 p-6 rounded-lg">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Clock className="w-6 h-6 text-blue-400" />
          Recent Tracks
        </h3>
        
        {stats.recentTracks.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No tracks yet</p>
        ) : (
          <div className="space-y-3">
            {stats.recentTracks.map((track) => (
              <div key={track._id} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg">
                <img src={track.coverUrl} alt={track.title} className="w-12 h-12 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{track.title}</p>
                  <p className="text-sm text-gray-400 truncate">{track.artist}</p>
                </div>
                <p className="text-xs text-gray-500">
                  {new Date(track.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StatsView;
