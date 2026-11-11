import React from 'react';
import { CropType } from '../services/inferenceEngine';
import { LanguageCode, translationsData } from '../data/translations';
import { CheckCircle2 } from 'lucide-react';

interface CropSelectorProps {
  selectedCrop: CropType;
  onSelectCrop: (crop: CropType) => void;
  currentLang: LanguageCode;
}

export const CropSelector: React.FC<CropSelectorProps> = ({
  selectedCrop,
  onSelectCrop,
  currentLang
}) => {
  const t = translationsData[currentLang];

  const cropItems: Array<{
    id: CropType;
    name: string;
    sub: string;
    scientific: string;
    icon: string;
    badgeColor: string;
  }> = [
    {
      id: 'maize',
      name: t.crops.maize.name,
      sub: t.crops.maize.desc,
      scientific: 'Zea mays',
      icon: '🌽',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300'
    },
    {
      id: 'cassava',
      name: t.crops.cassava.name,
      sub: t.crops.cassava.desc,
      scientific: 'Manihot esculenta',
      icon: '🌿',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300'
    },
    {
      id: 'tomato',
      name: t.crops.tomato.name,
      sub: t.crops.tomato.desc,
      scientific: 'Solanum lycopersicum',
      icon: '🍅',
      badgeColor: 'bg-rose-100 text-rose-900 border-rose-300'
    }
  ];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-base font-bold text-[#1F2933]">
          {t.stepChooseCrop}
        </h2>
        <span className="text-xs text-[#4B5563]">
          Selected: <strong className="text-[#2E7D32]">{t.cropLabels[selectedCrop]}</strong>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {cropItems.map((item) => {
          const isSelected = selectedCrop === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectCrop(item.id)}
              className={`p-3 rounded-xl border-2 text-left transition-all touch-target flex flex-col justify-between ${
                isSelected
                  ? 'border-[#2E7D32] bg-[#A5D6A7]/20 shadow-sm ring-2 ring-[#2E7D32]/20'
                  : 'border-gray-200 bg-white hover:border-[#A5D6A7] hover:bg-[#F7F9F4]'
              }`}
            >
              <div className="flex items-start justify-between w-full mb-1">
                <span className="text-2xl" role="img" aria-label={item.name}>
                  {item.icon}
                </span>
                {isSelected && (
                  <CheckCircle2 className="w-5 h-5 text-[#2E7D32] fill-[#A5D6A7]" />
                )}
              </div>
              <div>
                <p className="text-base font-bold text-[#1F2933] leading-tight">
                  {item.name}
                </p>
                <p className="text-[11px] text-[#4B5563] italic truncate">
                  {item.scientific}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
