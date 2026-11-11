import React, { useState } from 'react';
import { LanguageCode, translationsData } from '../data/translations';
import knowledgeBaseData from '../data/knowledge_base.json';
import { Search, BookOpen, ChevronRight, Sprout, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface KnowledgeBaseProps {
  currentLang: LanguageCode;
  onSelectCondition: (classId: string) => void;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({
  currentLang,
  onSelectCondition
}) => {
  const t = translationsData[currentLang];
  const kb = knowledgeBaseData as any;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropFilter, setSelectedCropFilter] = useState<'all' | 'maize' | 'cassava' | 'tomato'>('all');

  const classList = Object.entries(kb.classes).map(([id, data]: [string, any]) => ({
    id,
    ...data,
    translation: data.translations[currentLang] || data.translations['en']
  }));

  const filtered = classList.filter((item) => {
    // Crop filter
    if (selectedCropFilter !== 'all' && item.crop !== selectedCropFilter) {
      return false;
    }
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = (item.translation?.name || '').toLowerCase();
      const symptoms = (item.translation?.symptoms || '').toLowerCase();
      return name.includes(q) || symptoms.includes(q);
    }
    return true;
  });

  const getStatusBadge = (statusLevel: string) => {
    switch (statusLevel) {
      case 'healthy':
        return {
          icon: CheckCircle2,
          color: 'text-[#2E7D32]',
          label: 'Healthy'
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          color: 'text-[#8A5300]',
          label: 'Deficiency'
        };
      default:
        return {
          icon: ShieldAlert,
          color: 'text-[#D32F2F]',
          label: 'Disease / Pest'
        };
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5563]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search symptoms or diseases..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 bg-white text-sm text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
        />
      </div>

      {/* Segmented Filter Controls (Interactive Buttons) */}
      <div className="flex items-center gap-1.5 p-1 bg-gray-200/60 rounded-xl overflow-x-auto">
        <button
          onClick={() => setSelectedCropFilter('all')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap touch-target ${
            selectedCropFilter === 'all'
              ? 'bg-white text-[#1F2933] shadow-xs'
              : 'text-[#4B5563] hover:text-[#1F2933]'
          }`}
        >
          All Conditions ({classList.length})
        </button>
        <button
          onClick={() => setSelectedCropFilter('maize')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap touch-target ${
            selectedCropFilter === 'maize'
              ? 'bg-white text-[#1F2933] shadow-xs'
              : 'text-[#4B5563] hover:text-[#1F2933]'
          }`}
        >
          🌽 {t.cropLabels.maize}
        </button>
        <button
          onClick={() => setSelectedCropFilter('cassava')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap touch-target ${
            selectedCropFilter === 'cassava'
              ? 'bg-white text-[#1F2933] shadow-xs'
              : 'text-[#4B5563] hover:text-[#1F2933]'
          }`}
        >
          🌿 {t.cropLabels.cassava}
        </button>
        <button
          onClick={() => setSelectedCropFilter('tomato')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap touch-target ${
            selectedCropFilter === 'tomato'
              ? 'bg-white text-[#1F2933] shadow-xs'
              : 'text-[#4B5563] hover:text-[#1F2933]'
          }`}
        >
          🍅 {t.cropLabels.tomato}
        </button>
      </div>

      {/* Cards List */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const badge = getStatusBadge(item.status_level);
          const BadgeIcon = badge.icon;
          const cropName =
            item.crop === 'maize'
              ? t.cropLabels.maize
              : item.crop === 'cassava'
              ? t.cropLabels.cassava
              : item.crop === 'tomato'
              ? t.cropLabels.tomato
              : 'General';

          return (
            <div
              key={item.id}
              onClick={() => onSelectCondition(item.id)}
              className="p-4 rounded-xl bg-white border border-gray-200 hover:border-[#2E7D32] transition-colors shadow-xs cursor-pointer touch-target"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  {/* Clean unboxed metadata with bullet separator */}
                  <div className="flex items-center gap-1.5 text-xs text-[#4B5563] font-medium">
                    <span className="capitalize text-[#2E7D32] font-bold">{cropName}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`flex items-center gap-1 font-semibold ${badge.color}`}>
                      <BadgeIcon className="w-3.5 h-3.5" />
                      {badge.label}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-[#1F2933] leading-snug">
                    {item.translation?.name || item.id}
                  </h4>

                  <p className="text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                    {item.translation?.symptoms}
                  </p>
                </div>

                <div className="p-2 rounded-lg bg-[#F7F9F4] text-[#2E7D32] shrink-0 mt-2">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
