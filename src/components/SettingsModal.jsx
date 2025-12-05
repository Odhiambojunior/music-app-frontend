import React, { useState } from 'react';
import { X, Palette, Keyboard, Info } from 'lucide-react';
import { useTheme, themes } from '../context/ThemeContext';

function SettingsModal({ isOpen, onClose }) {
  const { currentTheme, changeTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('appearance');

  if (!isOpen) return null;

  const keyboardShortcuts = [
    { key: 'Space', action: 'Play/Pause' },
    { key: '→', action: 'Next track' },
    { key: '←', action: 'Previous track' },
    { key: '↑', action: 'Volume up' },
    { key: '↓', action: 'Volume down' },
    { key: 'M', action: 'Mute/Unmute' },
    { key: 'L', action: 'Like current song' },
    { key: 'S', action: 'Toggle shuffle' },
    { key: 'R', action: 'Toggle repeat' },
    { key: 'Q', action: 'Toggle queue' },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-10 rounded-full transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700">
          <button
            onClick={() => setActiveTab('appearance')}
            className={`flex items-center gap-2 px-6 py-3 transition ${
              activeTab === 'appearance'
                ? 'border-b-2 border-purple-500 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Palette className="w-5 h-5" />
            Appearance
          </button>
          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`flex items-center gap-2 px-6 py-3 transition ${
              activeTab === 'shortcuts'
                ? 'border-b-2 border-purple-500 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Keyboard className="w-5 h-5" />
            Shortcuts
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`flex items-center gap-2 px-6 py-3 transition ${
              activeTab === 'about'
                ? 'border-b-2 border-purple-500 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Info className="w-5 h-5" />
            About
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'appearance' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Choose Theme</h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(themes).map(([key, theme]) => (
                  <button
                    key={key}
                    onClick={() => changeTheme(key)}
                    className={`relative p-4 rounded-lg border-2 transition ${
                      currentTheme === key
                        ? 'border-purple-500 bg-purple-500 bg-opacity-20'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className={`h-24 rounded-lg bg-gradient-to-br ${theme.bg} mb-3`}></div>
                    <p className="font-semibold capitalize">{theme.name}</p>
                    {currentTheme === key && (
                      <div className="absolute top-2 right-2 bg-purple-500 rounded-full p-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Keyboard Shortcuts</h3>
              <div className="space-y-2">
                {keyboardShortcuts.map((shortcut, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-white bg-opacity-5 rounded-lg"
                  >
                    <span className="text-gray-300">{shortcut.action}</span>
                    <kbd className="px-3 py-1 bg-gray-800 border border-gray-600 rounded text-sm font-mono">
                      {shortcut.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">About MusicApp</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-400 mb-2">Version</p>
                  <p className="font-semibold">1.0.0</p>
                </div>
                <div>
                  <p className="text-gray-400 mb-2">Features</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-300">
                    <li>Play and manage your music library</li>
                    <li>Create and organize playlists</li>
                    <li>Upload your own music files</li>
                    <li>Search and filter tracks</li>
                    <li>Queue management</li>
                    <li>Keyboard shortcuts</li>
                    <li>Multiple themes</li>
                    <li>Persistent storage</li>
                  </ul>
                </div>
                <div>
                  <p className="text-gray-400 mb-2">Built with</p>
                  <p className="text-gray-300">React, Vite, Tailwind CSS</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700">
          <button
            onClick={onClose}
            className="w-full bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg transition font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;