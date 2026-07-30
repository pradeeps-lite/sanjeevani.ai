import React from 'react';
import { Home, HeartPulse, FileText, Bot, Users } from 'lucide-react';
import { ScreenType } from '../types';
import { getTranslation } from '../data/translations';

interface BottomNavProps {
  activeScreen: ScreenType;
  onSelectScreen: (screen: ScreenType) => void;
  selectedLanguage?: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeScreen,
  onSelectScreen,
  selectedLanguage = 'हिंदी',
}) => {
  const t = getTranslation(selectedLanguage);

  const tabs = [
    { id: 'home' as ScreenType, label: t.navHome, icon: Home },
    { id: 'symptom-checker' as ScreenType, label: t.navSymptom, icon: HeartPulse },
    { id: 'family-records' as ScreenType, label: t.navRecords, icon: FileText },
    { id: 'ask-ai' as ScreenType, label: t.navAskAI, icon: Bot },
    { id: 'nearby-clinics' as ScreenType, label: t.navClinics, icon: Users },
  ];

  return (
    <div className="sticky bottom-0 left-0 right-0 bg-[#FFFDF7] border-t border-[#E8E2D2] px-2 py-1.5 flex items-center justify-around z-30 shadow-lg">
      {tabs.map((tab, idx) => {
        const Icon = tab.icon;
        const isActive = activeScreen === tab.id;

        return (
          <button
            key={idx + tab.id}
            onClick={() => onSelectScreen(tab.id)}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition ${
              isActive
                ? 'text-[#2E6B4F] font-bold scale-105'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <div
              className={`p-1 rounded-full ${
                isActive ? 'bg-[#E2F0E8] text-[#2E6B4F]' : ''
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
