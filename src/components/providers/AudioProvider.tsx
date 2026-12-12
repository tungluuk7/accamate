'use client';

import { createContext, useContext, useState, useRef, useEffect, type ReactNode } from 'react';

type AudioContextType = {
  isPlaying: boolean;
  failed: boolean;
  togglePlay: () => void;
};

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.src = 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3';
    audio.loop = true;
    audio.volume = 0.2;
    audio.onplaying = () => setIsPlaying(true);
    audio.onpause = () => setIsPlaying(false);
    audioRef.current = audio;
    return () => audio.pause();
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setFailed(false);
    if (!audio.paused) audio.pause();
    else {
      if (audio.error) audio.load();
      audio.play().catch(error => {
        if (error.name !== 'AbortError') {
          setFailed(true);
          setTimeout(() => setFailed(false), 4000);
        }
      });
    }
  };

  return <AudioContext.Provider value={{ isPlaying, togglePlay, failed }}>{children}</AudioContext.Provider>;
}

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within an AudioProvider');
  return context;
};
