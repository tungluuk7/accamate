'use client';

import { useTheme } from 'next-themes';
import { useAudio } from '@/components/providers/AudioProvider';
import { Moon, Sun, Headphones, Volume2 } from 'lucide-react';
import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

export function GlobalTools() {
  const { resolvedTheme, setTheme } = useTheme();
  const { isPlaying, togglePlay, failed } = useAudio();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const dark = mounted && resolvedTheme === 'dark';
  const audioLabel = isPlaying ? 'Mute Music' : 'Play Lofi';

  return (
    <div className="relative flex shrink-0 items-center gap-[8px]">
      <button onClick={togglePlay} className={`tool utility-icon ${isPlaying ? 'bg-sky text-info' : ''}`}
        title={audioLabel} aria-label={audioLabel} aria-pressed={isPlaying}>
        {isPlaying ? <Volume2 size={22} /> : <Headphones size={22} />}
      </button>
      <button className="tool utility-icon" onClick={() => setTheme(dark ? 'light' : 'dark')}
        title="Toggle Theme" aria-label="Dark mode" aria-pressed={dark}>
        {dark ? <Sun size={22} /> : <Moon size={22} />}
      </button>
      {failed && <span role="alert" className="absolute right-0 top-full z-30 w-44 rounded-xl bg-coral p-2 text-sm text-destructive">Audio unavailable. Try again.</span>}
    </div>
  );
}
