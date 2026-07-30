import React, { useState, useEffect } from 'react';
import {
  AIRecommendation,
  FamilyMember,
  MedicalRecord,
  Medicine,
  PlatformMode,
  ScreenType,
  SymptomState,
} from './types';
import {
  INITIAL_CLINICS,
  INITIAL_FAMILY_MEMBERS,
  INITIAL_MEDICINES,
  INITIAL_RECORDS,
} from './data/mockData';
import { evaluateSymptoms } from './services/api';
import { useUserLocation } from './hooks/useUserLocation';
import { DeviceFrame } from './components/DeviceFrame';
import { BottomNav } from './components/BottomNav';
import { SplashScreen } from './components/screens/SplashScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { AskAIScreen } from './components/screens/AskAIScreen';
import { SymptomCheckerScreen } from './components/screens/SymptomCheckerScreen';
import { PrescriptionScannerScreen } from './components/screens/PrescriptionScannerScreen';
import { AIRecommendationScreen } from './components/screens/AIRecommendationScreen';
import { FamilyRecordsScreen } from './components/screens/FamilyRecordsScreen';
import { NearbyClinicsScreen } from './components/screens/NearbyClinicsScreen';
import { EmergencyHelpScreen } from './components/screens/EmergencyHelpScreen';
import { MedicineReminderScreen } from './components/screens/MedicineReminderScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { ShakeSOSModal } from './components/modals/ShakeSOSModal';
import { AddReminderModal } from './components/modals/AddReminderModal';
import { AddFamilyMemberModal } from './components/modals/AddFamilyMemberModal';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenType>('splash');
  const [platform, setPlatform] = useState<PlatformMode>('android');
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('हिंदी');

  // Live User Location Hook
  const { location: userLocation, refreshLocation: onRefreshLocation } = useUserLocation();

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(
    INITIAL_FAMILY_MEMBERS
  );
  const [medicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [records, setRecords] = useState<MedicalRecord[]>(INITIAL_RECORDS);
  const [clinics, setClinics] = useState(INITIAL_CLINICS);

  const [currentRecommendation, setCurrentRecommendation] =
    useState<AIRecommendation>({
      likelyCause: 'Viral Fever',
      description: 'Based on your reported symptoms of body pain and warmth.',
      recommendedAction:
        'Rest, drink plenty of fluids and take paracetamol for fever.',
      medicines: [
        {
          name: 'Tab. Paracetamol 650mg',
          frequency: '1-1-1 after food',
          purpose: 'Pain reliever / Fever reducer',
        },
      ],
      whenToSeeDoctor:
        'If fever lasts more than 3 days, or if you feel breathlessness or severe weakness.',
      redFlags: ['Chest pain', 'Breathlessness', 'Severe weakness'],
      disclaimer:
        'This is not a diagnosis. Please consult a doctor if symptoms persist.',
    });

  // Modal Dialog States
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [isAddReminderOpen, setIsAddReminderOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  // Real Device Motion Accelerometer Shake Detection for Auto SOS Trigger
  useEffect(() => {
    let lastX = 0;
    let lastY = 0;
    let lastZ = 0;
    let lastTime = 0;

    const handleDeviceMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

      const now = Date.now();
      if (now - lastTime > 120) {
        const timeDiff = now - lastTime;
        lastTime = now;

        const deltaX = Math.abs(acc.x - lastX);
        const deltaY = Math.abs(acc.y - lastY);
        const deltaZ = Math.abs(acc.z - lastZ);

        // Shake speed calculation threshold
        const totalDelta = deltaX + deltaY + deltaZ;
        if (totalDelta > 20 || (deltaX > 10 && deltaY > 10)) {
          setIsSOSModalOpen(true);
        }

        lastX = acc.x;
        lastY = acc.y;
        lastZ = acc.z;
      }
    };

    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      window.addEventListener('devicemotion', handleDeviceMotion);
    }

    return () => {
      if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
        window.removeEventListener('devicemotion', handleDeviceMotion);
      }
    };
  }, []);

  // Toggle Medicine Taken Checklist
  const handleToggleTakeMedicine = (medId: string, slotIdx: number) => {
    setMedicines((prev) =>
      prev.map((med) => {
        if (med.id === medId) {
          const updatedSlots = [...med.timeSlots];
          updatedSlots[slotIdx] = {
            ...updatedSlots[slotIdx],
            taken: !updatedSlots[slotIdx].taken,
          };
          return { ...med, timeSlots: updatedSlots };
        }
        return med;
      })
    );
  };

  // Evaluate Symptoms & Navigate to Recommendation
  const handleProceedToRecommendation = async (symptomState: SymptomState) => {
    setActiveScreen('ai-recommendation');
    const rec = await evaluateSymptoms(symptomState, isOffline);
    setCurrentRecommendation(rec);
  };

  // Handlers for Adding Data
  const handleAddMedicine = (newMed: Medicine) => {
    setMedicines((prev) => [newMed, ...prev]);
  };

  const handleAddFamilyMember = (newMember: FamilyMember) => {
    setFamilyMembers((prev) => [...prev, newMember]);
  };

  return (
    <DeviceFrame
      activeScreen={activeScreen}
      onSelectScreen={setActiveScreen}
      platform={platform}
      onTogglePlatform={() =>
        setPlatform((p) => (p === 'android' ? 'ios' : 'android'))
      }
      isOffline={isOffline}
      onToggleOffline={() => setIsOffline((o) => !o)}
      onTriggerSOS={() => setIsSOSModalOpen(true)}
      selectedLanguage={selectedLanguage}
      onLanguageChange={setSelectedLanguage}
    >
      {/* Screen Router Views */}
      <div className="flex-1 flex flex-col justify-between">
        <div className="flex-1 flex flex-col">
          {activeScreen === 'splash' && (
            <SplashScreen onGetStarted={() => setActiveScreen('home')} />
          )}

          {activeScreen === 'home' && (
            <HomeScreen
              userName={familyMembers[0]?.name || 'Sita Devi'}
              onNavigate={setActiveScreen}
              selectedLanguage={selectedLanguage}
              onSelectLanguage={setSelectedLanguage}
              userLocation={userLocation}
              onRefreshLocation={onRefreshLocation}
            />
          )}

          {activeScreen === 'ask-ai' && (
            <AskAIScreen
              onBack={() => setActiveScreen('home')}
              onNavigate={setActiveScreen}
              isOffline={isOffline}
              selectedLanguage={selectedLanguage}
              onSelectLanguage={setSelectedLanguage}
            />
          )}

          {activeScreen === 'symptom-checker' && (
            <SymptomCheckerScreen
              onBack={() => setActiveScreen('home')}
              onProceedToResult={handleProceedToRecommendation}
            />
          )}

          {activeScreen === 'prescription-scanner' && (
            <PrescriptionScannerScreen
              onBack={() => setActiveScreen('home')}
              onNavigate={setActiveScreen}
              isOffline={isOffline}
            />
          )}

          {activeScreen === 'ai-recommendation' && (
            <AIRecommendationScreen
              onBack={() => setActiveScreen('symptom-checker')}
              onNavigate={setActiveScreen}
              recommendation={currentRecommendation}
            />
          )}

          {activeScreen === 'family-records' && (
            <FamilyRecordsScreen
              onBack={() => setActiveScreen('home')}
              onNavigate={setActiveScreen}
              familyMembers={familyMembers}
              records={records}
              onOpenAddMemberModal={() => setIsAddMemberOpen(true)}
            />
          )}

          {activeScreen === 'nearby-clinics' && (
            <NearbyClinicsScreen
              onBack={() => setActiveScreen('home')}
              clinics={clinics}
              userLocation={userLocation}
              onRefreshLocation={onRefreshLocation}
              selectedLanguage={selectedLanguage}
            />
          )}

          {activeScreen === 'emergency-help' && (
            <EmergencyHelpScreen
              onBack={() => setActiveScreen('home')}
              onNavigate={setActiveScreen}
              onTriggerSOS={() => setIsSOSModalOpen(true)}
            />
          )}

          {activeScreen === 'medicine-reminder' && (
            <MedicineReminderScreen
              onBack={() => setActiveScreen('home')}
              medicines={medicines}
              onToggleTakeMedicine={handleToggleTakeMedicine}
              onOpenAddModal={() => setIsAddReminderOpen(true)}
            />
          )}

          {activeScreen === 'settings' && (
            <SettingsScreen
              onBack={() => setActiveScreen('home')}
              selectedLanguage={selectedLanguage}
              onSelectLanguage={setSelectedLanguage}
              isOffline={isOffline}
              onToggleOffline={() => setIsOffline((o) => !o)}
            />
          )}
        </div>

        {/* Show Bottom Navbar on applicable screens */}
        {activeScreen !== 'splash' && (
          <BottomNav
            activeScreen={activeScreen}
            onSelectScreen={setActiveScreen}
            selectedLanguage={selectedLanguage}
          />
        )}
      </div>

      {/* Global Modals */}
      <ShakeSOSModal
        isOpen={isSOSModalOpen}
        onClose={() => setIsSOSModalOpen(false)}
        onConfirmSOS={() => {
          setIsSOSModalOpen(false);
          setActiveScreen('emergency-help');
        }}
        userLocation={userLocation}
      />

      <AddReminderModal
        isOpen={isAddReminderOpen}
        onClose={() => setIsAddReminderOpen(false)}
        onAddMedicine={handleAddMedicine}
      />

      <AddFamilyMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        onAddMember={handleAddFamilyMember}
      />
    </DeviceFrame>
  );
}
