import { Sun, Moon, Volume2, VolumeX, Wind } from 'lucide-react';

interface StudioControlBarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  audioPlaying: boolean;
  onToggleAudio: () => void;
  breezeMultiplier: number;
  onToggleBreeze: () => void;
}

export function StudioControlBar({
  theme,
  onToggleTheme,
  audioPlaying,
  onToggleAudio,
  breezeMultiplier,
  onToggleBreeze,
}: StudioControlBarProps) {
  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex items-center gap-1 p-1 bg-[#EFEAE0] dark:bg-[#1A1C18] border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 shadow-md"
      role="region"
      aria-label="Atmosphere Controls"
    >
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1C1A] dark:text-[#F4F1EA] hover:bg-[#FAF8F4] dark:hover:bg-[#252822] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {theme === 'dark' ? (
          <>
            <Sun className="w-3.5 h-3.5 text-[#D8B467]" />
            <span>Light</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-[#4A634E]" />
            <span>Dark</span>
          </>
        )}
      </button>

      <div className="w-px h-4 bg-[#1C1C1A]/15 dark:bg-[#F4F1EA]/15" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleAudio}
        aria-label={audioPlaying ? 'Mute ambient Tokyo music' : 'Play ambient Tokyo music'}
        aria-pressed={audioPlaying}
        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          audioPlaying
            ? 'bg-[#4A634E] text-[#FAF8F4] dark:bg-[#7D9B80] dark:text-[#111210]'
            : 'text-[#1C1C1A] dark:text-[#F4F1EA] hover:bg-[#FAF8F4] dark:hover:bg-[#252822]'
        }`}
      >
        {audioPlaying ? (
          <Volume2 className="w-3.5 h-3.5" />
        ) : (
          <VolumeX className="w-3.5 h-3.5" />
        )}
        <span>{audioPlaying ? 'Sound On' : 'Ambient'}</span>
      </button>

      <div className="hidden sm:block w-px h-4 bg-[#1C1C1A]/15 dark:bg-[#F4F1EA]/15" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleBreeze}
        aria-label="Adjust sakura spring breeze"
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1C1A] dark:text-[#F4F1EA] hover:bg-[#FAF8F4] dark:hover:bg-[#252822] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Wind className="w-3.5 h-3.5 text-[#A62C2B] dark:text-[#D95554]" />
        <span>{breezeMultiplier > 1.2 ? 'Gust' : 'Calm'}</span>
      </button>
    </div>
  );
}
