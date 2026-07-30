import React from 'react';
import {
  Smartphone,
  Wifi,
  WifiOff,
  Battery,
  Volume2,
  AlertTriangle,
} from 'lucide-react';
import { PlatformMode, ScreenType } from '../types';

interface DeviceFrameProps {
  children: React.ReactNode;
  activeScreen: ScreenType;
  onSelectScreen: (screen: ScreenType) => void;
  platform: PlatformMode;
  onTogglePlatform: () => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  onTriggerSOS: () => void;
  selectedLanguage: string;
  onLanguageChange: (lang: string) => void;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({
  children,
  activeScreen,
  onSelectScreen,
  platform,
  onTogglePlatform,
  isOffline,
  onToggleOffline,
  onTriggerSOS,
  selectedLanguage,
  onLanguageChange,
}) => {
  return (
    <div className="min-h-screen bg-[#EFECE6] text-gray-800 font-sans flex flex-col items-center justify-start p-2 sm:p-4 md:p-6 relative">
      {/* Shake SOS Floating Button in Corner */}
      <button
        onClick={onTriggerSOS}
        className="fixed top-4 right-4 z-50 flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-2xl text-xs font-black shadow-xl transition transform active:scale-95 ring-2 ring-red-500 ring-offset-2 animate-pulse"
        title="Simulate Shake for SOS Emergency"
      >
        <AlertTriangle className="w-4 h-4" />
        <span>Shake SOS</span>
      </button>

      {/* Realistic Mobile Chassis / Device Shell */}
      <div className="relative w-full max-w-[410px] h-[830px] bg-slate-900 rounded-[50px] p-3 shadow-2xl border-4 border-slate-700 flex flex-col overflow-hidden">
        {/* iOS Notch / Android Camera Hole */}
        {platform === 'ios' ? (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-5 bg-black rounded-full z-40 flex items-center justify-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#0d1e2e]" />
          </div>
        ) : (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-40 border border-slate-800" />
        )}

        {/* Mobile Screen Container */}
        <div className="relative w-full h-full bg-[#FBF7EE] rounded-[38px] overflow-hidden flex flex-col">
          {/* Status Bar */}
          <div className="w-full pt-3 px-6 pb-1 flex items-center justify-between text-xs font-semibold text-gray-800 select-none z-30 bg-[#FBF7EE]/90 backdrop-blur-sm">
            <span>9:41</span>
            <div className="flex items-center gap-1.5">
              {isOffline ? (
                <WifiOff className="w-3.5 h-3.5 text-amber-700" />
              ) : (
                <Wifi className="w-3.5 h-3.5 text-gray-800" />
              )}
              <span className="text-[10px] font-bold text-gray-600 uppercase">5G</span>
              <Battery className="w-4 h-4 text-gray-800" />
            </div>
          </div>

          {/* Screen Content Viewport */}
          <div className="flex-1 w-full overflow-y-auto custom-scrollbar relative flex flex-col">
            {children}
          </div>

          {/* iOS / Android Home Indicator Bar */}
          {platform === 'ios' ? (
            <div className="w-full pb-1 flex justify-center bg-[#FBF7EE] z-20">
              <div className="w-32 h-1 bg-gray-400 rounded-full my-1" />
            </div>
          ) : (
            <div className="w-full py-1.5 flex justify-center items-center gap-12 bg-[#FBF7EE] z-20 border-t border-gray-200">
              <div className="w-3 h-3 border-2 border-gray-600 rotate-45" />
              <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-600" />
              <div className="w-3 h-3 border-l-2 border-b-2 border-gray-600" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
