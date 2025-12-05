import React, { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

function AudioVisualizer({ audioRef, isPlaying }) {
  const waveformRef = useRef(null);
  const wavesurferRef = useRef(null);

  useEffect(() => {
    if (waveformRef.current && !wavesurferRef.current) {
      wavesurferRef.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#a855f7',
        progressColor: '#7c3aed',
        cursorColor: '#ffffff',
        barWidth: 2,
        barRadius: 3,
        cursorWidth: 1,
        height: 60,
        barGap: 2,
      });

      // Load audio from the audio element
      if (audioRef.current) {
        wavesurferRef.current.load(audioRef.current);
      }
    }

    return () => {
      if (wavesurferRef.current) {
        wavesurferRef.current.destroy();
        wavesurferRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (wavesurferRef.current && audioRef.current) {
      wavesurferRef.current.load(audioRef.current);
    }
  }, [audioRef.current?.src]);

  useEffect(() => {
    if (wavesurferRef.current) {
      if (isPlaying) {
        wavesurferRef.current.play();
      } else {
        wavesurferRef.current.pause();
      }
    }
  }, [isPlaying]);

  return (
    <div className="w-full">
      <div ref={waveformRef} className="w-full" />
    </div>
  );
}

export default AudioVisualizer;