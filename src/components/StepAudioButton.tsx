import React from 'react';
import { Volume2, Square, Loader2 } from 'lucide-react';

interface StepAudioButtonProps {
  isPlaying: boolean;
  isLoading?: boolean;
  onClick: () => void;
  label?: string;
  size?: 'sm' | 'md';
}

export const StepAudioButton: React.FC<StepAudioButtonProps> = ({
  isPlaying,
  isLoading = false,
  onClick,
  label,
  size = 'md'
}) => {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      disabled={isLoading}
      aria-label={isPlaying ? 'Stop audio' : 'Play audio for this step'}
      title={isPlaying ? 'Stop audio' : 'Play audio'}
      className={`touch-target flex items-center justify-center gap-1.5 rounded-xl font-bold transition-all active:scale-[0.96] shadow-xs select-none ${
        size === 'sm'
          ? 'px-3 py-1.5 text-xs min-h-[44px]'
          : 'px-4 py-2 text-xs min-h-[44px]'
      } ${
        isPlaying
          ? 'bg-[#F9A825] text-[#1F2933] ring-2 ring-[#8A5300]/40'
          : 'bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#2E7D32] border border-[#A5D6A7]'
      }`}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-[#1F2933]" />
      ) : isPlaying ? (
        <>
          <Square className="w-3.5 h-3.5 fill-current text-[#1F2933]" />
          <span>Stop</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 text-[#2E7D32]" />
          <span>{label || 'Play'}</span>
        </>
      )}
    </button>
  );
};
