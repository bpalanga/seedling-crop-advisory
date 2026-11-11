import React from 'react';
import { CropType } from '../services/inferenceEngine';
import { LanguageCode, translationsData } from '../data/translations';
import { HelpCircle, Volume2, ArrowRightLeft, Check } from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';

interface CropMismatchModalProps {
  selectedCrop: CropType;
  detectedCrop: CropType;
  margin: number;
  currentLang: LanguageCode;
  onConfirmSelected: () => void;
  onSwitchToDetected: () => void;
}

export const CropMismatchModal: React.FC<CropMismatchModalProps> = ({
  selectedCrop,
  detectedCrop,
  margin,
  currentLang,
  onConfirmSelected,
  onSwitchToDetected
}) => {
  const t = translationsData[currentLang];

  const cropIcons: Record<CropType, string> = {
    maize: '🌽',
    cassava: '🌿',
    tomato: '🍅'
  };

  const selectedCropName = t.cropLabels[selectedCrop];
  const detectedCropName = t.cropLabels[detectedCrop];

  // Interpolate placeholders
  const promptMessage = t.cropMismatchText
    .replace('{detected_crop}', detectedCropName)
    .replace('{selected_crop}', selectedCropName);

  const keepText = t.keepSelectedCrop.replace('{selected_crop}', selectedCropName);
  const switchText = t.switchToDetectedCrop.replace('{detected_crop}', detectedCropName);

  const handleReadAloud = () => {
    audioPlayer.playAdvice(
      promptMessage,
      currentLang,
      'crop_mismatch',
      {
        onStart: () => {},
        onEnd: () => {},
        onError: () => {},
        onVoiceUnavailable: () => {},
        onPendingRecording: () => {}
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-[#8A5300] overflow-hidden">
        {/* Header */}
        <div className="bg-[#FFF8E1] px-5 py-4 border-b border-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#8A5300]">
            <HelpCircle className="w-6 h-6 shrink-0" />
            <h3 className="text-lg font-bold">
              {t.cropMismatchTitle}
            </h3>
          </div>
          <button
            onClick={handleReadAloud}
            className="p-2 rounded-full bg-white border border-amber-300 hover:bg-amber-50 text-[#8A5300] shadow-sm touch-target flex items-center justify-center"
            title="Listen to question"
            aria-label="Read Question Aloud"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Crop Comparison */}
        <div className="p-5">
          <div className="grid grid-cols-2 gap-3 mb-4 text-center">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-3xl block mb-1">{cropIcons[selectedCrop]}</span>
              <p className="text-xs text-[#4B5563]">You Selected:</p>
              <p className="text-base font-bold text-[#1F2933]">{selectedCropName}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300">
              <span className="text-3xl block mb-1">{cropIcons[detectedCrop]}</span>
              <p className="text-xs text-[#8A5300] font-semibold">Model Detects:</p>
              <p className="text-base font-bold text-[#8A5300]">{detectedCropName}</p>
            </div>
          </div>

          {/* Formatted Message */}
          <p className="text-base text-[#1F2933] font-medium leading-relaxed mb-4">
            {promptMessage}
          </p>

          <p className="text-xs text-[#4B5563] mb-5">
            Confidence margin: <strong>+{Math.round(margin * 100)}%</strong> towards {detectedCropName}.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5">
            {/* Primary Action: Switch to detected crop */}
            <button
              onClick={onSwitchToDetected}
              className="w-full py-3.5 px-4 rounded-xl bg-[#F9A825] hover:bg-[#f59e0b] active:scale-[0.98] transition-transform text-[#1F2933] font-bold text-base flex items-center justify-center gap-2 shadow-sm touch-target"
            >
              <ArrowRightLeft className="w-5 h-5" />
              <span>{switchText}</span>
            </button>

            {/* Secondary Action: Keep originally selected crop */}
            <button
              onClick={onConfirmSelected}
              className="w-full py-3 px-4 rounded-xl border border-gray-300 hover:bg-gray-50 text-[#1F2933] font-semibold text-sm flex items-center justify-center gap-2 transition-colors touch-target"
            >
              <Check className="w-4 h-4 text-[#2E7D32]" />
              <span>{keepText}</span>
            </button>
          </div>

          {/* Draft Tag for Kaonde or Luvale */}
          {(currentLang === 'kqn' || currentLang === 'lue') && (
            <p className="text-[11px] text-[#8A5300] mt-3 text-center italic">
              * Draft Translation, Community Field Review Required
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
