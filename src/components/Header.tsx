import React from 'react';
import { LanguageCode, translationsData } from '../data/translations';
import { Leaf, Wifi, WifiOff, Wrench } from 'lucide-react';

interface HeaderProps {
  currentLang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  isOnline: boolean;
  onOpenTools: () => void;
  activeTab: 'scanner' | 'knowledge';
  onTabChange: (tab: 'scanner' | 'knowledge') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  isOnline,
  onOpenTools,
  activeTab,
  onTabChange
}) => {
  const t = translationsData[currentLang];

  const languages: { code: LanguageCode; label: string; isDraft: boolean }[] = [
    { code: 'en', label: 'EN', isDraft: false },
    { code: 'sw', label: 'SW', isDraft: false },
    { code: 'kqn', label: 'KQN*', isDraft: true },
    { code: 'lue', label: 'LUE*', isDraft: true }
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#2E7D32] text-white shadow-md">
      {/* Main Top Bar */}
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <button
          onClick={() => onTabChange('scanner')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="w-9 h-9 rounded-lg bg-[#A5D6A7] text-[#2E7D32] flex items-center justify-center font-bold shadow-inner">
            <Leaf className="w-5 h-5 text-[#2E7D32]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white leading-none">
              Seedling
            </h1>
            <p className="text-[11px] text-[#A5D6A7] font-medium tracking-wide mt-0.5">
              Crop Advisory · Zambia
            </p>
          </div>
        </button>

        {/* Right Zone: Language Switcher and Tools Link */}
        <div className="flex items-center gap-2">
          {/* Language Switcher Buttons */}
          <div className="flex items-center bg-[#1B5E20] p-1 rounded-lg border border-[#388E3C]">
            {languages.map((lang) => {
              const isActive = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => onLanguageChange(lang.code)}
                  title={lang.isDraft ? 'Draft Translation — Field Review Required' : undefined}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors touch-target min-w-[36px] ${
                    isActive
                      ? 'bg-[#F9A825] text-[#1F2933] shadow-sm'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          {/* Tools link for Extension Officers & Engineers */}
          <button
            onClick={onOpenTools}
            className="p-2 rounded-lg bg-[#1B5E20] hover:bg-[#388E3C] text-white/90 transition-colors touch-target flex items-center justify-center"
            title="Extension & ML Tools"
            aria-label="Extension Tools"
          >
            <Wrench className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-bar: Navigation Tabs & Offline Status */}
      <div className="bg-[#1B5E20] border-t border-[#388E3C]/50 px-4 py-1.5 text-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 font-medium">
            <button
              onClick={() => onTabChange('scanner')}
              className={`py-1 border-b-2 transition-colors ${
                activeTab === 'scanner'
                  ? 'border-[#F9A825] text-white font-bold'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              Field Scanner
            </button>
            <button
              onClick={() => onTabChange('knowledge')}
              className={`py-1 border-b-2 transition-colors ${
                activeTab === 'knowledge'
                  ? 'border-[#F9A825] text-white font-bold'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              {t.stepKnowledgeBase}
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-white/80 font-medium">
            {isOnline ? (
              <span className="flex items-center gap-1 text-[#A5D6A7]">
                <Wifi className="w-3.5 h-3.5" />
                <span>{t.onlineMode}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[#F9A825] font-semibold">
                <WifiOff className="w-3.5 h-3.5" />
                <span>{t.offlineMode}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
