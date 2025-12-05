import React from 'react';
import { Music, Search, Home, Library, PlusCircle } from 'lucide-react';

function Sidebar({ activeView, setActiveView }) {
  return (
    <div className="w-64 bg-black bg-opacity-40 backdrop-blur-lg p-6 flex flex-col">
      <div className="flex items-center gap-2 mb-8">
        <Music className="w-8 h-8 text-purple-400" />
        <h1 className="text-2xl font-bold">MusicApp</h1>
      </div>

      <nav className="flex flex-col gap-2">
        <button
          onClick={() => setActiveView('home')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
            activeView === 'home' ? 'bg-purple-600' : 'hover:bg-white hover:bg-opacity-10'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>
        <button
          onClick={() => setActiveView('search')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
            activeView === 'search' ? 'bg-purple-600' : 'hover:bg-white hover:bg-opacity-10'
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>
        <button
          onClick={() => setActiveView('library')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
            activeView === 'library' ? 'bg-purple-600' : 'hover:bg-white hover:bg-opacity-10'
          }`}
        >
          <Library className="w-5 h-5" />
          <span>Your Library</span>
        </button>
      </nav>

      <div className="mt-8">
        <button className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition w-full">
          <PlusCircle className="w-5 h-5" />
          <span>Create Playlist</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;