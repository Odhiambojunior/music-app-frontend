import { useEffect } from 'react';

export const useKeyboardShortcuts = (handlers) => {
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Ignore if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          handlers.togglePlay?.();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handlers.playNext?.();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handlers.playPrevious?.();
          break;
        case 'ArrowUp':
          e.preventDefault();
          handlers.volumeUp?.();
          break;
        case 'ArrowDown':
          e.preventDefault();
          handlers.volumeDown?.();
          break;
        case 'KeyM':
          e.preventDefault();
          handlers.toggleMute?.();
          break;
        case 'KeyL':
          e.preventDefault();
          handlers.toggleLike?.();
          break;
        case 'KeyS':
          e.preventDefault();
          handlers.toggleShuffle?.();
          break;
        case 'KeyR':
          e.preventDefault();
          handlers.toggleRepeat?.();
          break;
        case 'KeyQ':
          e.preventDefault();
          handlers.toggleQueue?.();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handlers]);
};