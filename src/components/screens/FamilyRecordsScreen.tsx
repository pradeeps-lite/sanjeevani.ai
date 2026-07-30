import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  ChevronRight,
  ClipboardList,
  Syringe,
  Activity,
  FileText,
  UserCheck,
} from 'lucide-react';
import { FamilyMember, MedicalRecord, ScreenType } from '../../types';

interface FamilyRecordsScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenType) => void;
  familyMembers: FamilyMember[];
  records: MedicalRecord[];
  onOpenAddMemberModal: () => void;
}

export const FamilyRecordsScreen: React.FC<FamilyRecordsScreenProps> = ({
  onBack,
  onNavigate,
  familyMembers,
  records,
  onOpenAddMemberModal,
}) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    familyMembers[0]?.id || 'f1'
  );

  const activeMember =
    familyMembers.find((m) => m.id === selectedMemberId) || familyMembers[0];

  const memberRecords = records.filter((r) => r.memberId === selectedMemberId);

  return (
    <div className="flex-1 flex flex-col bg-[#FBF7EE] text-gray-800 animate-fadeIn">
      {/* Top Header */}
      <div className="p-3 bg-white border-b border-[#E5DEC9] flex items-center justify-between sticky top-0 z-20 shadow-xs">
        <button
          onClick={onBack}
          className="p-1.5 rounded-full hover:bg-gray-100 text-gray-700"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-black text-gray-900">Family & Records</h1>
        <button
          onClick={onOpenAddMemberModal}
          className="px-3 py-1 bg-[#2E6B4F] text-white text-xs font-bold rounded-full flex items-center gap-1 shadow-2xs hover:bg-[#23533E]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Family Member Avatars Switcher (Matches Wireframe 7 Top Row) */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {familyMembers.map((member) => {
            const isSelected = member.id === selectedMemberId;
            return (
              <button
                key={member.id}
                onClick={() => setSelectedMemberId(member.id)}
                className="flex flex-col items-center shrink-0 group"
              >
                <div
                  className={`relative w-14 h-14 rounded-full p-0.5 transition ${
                    isSelected
                      ? 'ring-3 ring-[#2E6B4F] ring-offset-2 scale-105'
                      : 'opacity-70 group-hover:opacity-100'
                  }`}
                >
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-full h-full rounded-full object-cover shadow-2xs"
                    referrerPolicy="no-referrer"
                  />
                  {isSelected && (
                    <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#2E6B4F] text-white rounded-full flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-gray-900 mt-1">
                  {member.name}
                </span>
                <span className="text-[10px] text-gray-500 font-medium">
                  {member.relation}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Member Brief Summary Badge */}
        <div className="bg-[#E2F0E8] p-3 rounded-2xl border border-[#B8D7C4] flex items-center justify-between">
          <div>
            <h3 className="text-xs font-black text-[#2E6B4F]">
              {activeMember?.name} ({activeMember?.relation})
            </h3>
            <p className="text-[11px] font-semibold text-gray-600">
              Age: {activeMember?.age} yrs • Blood Group: {activeMember?.bloodGroup}
            </p>
          </div>
          <span className="text-[10px] font-bold text-emerald-800 bg-white px-2.5 py-1 rounded-full shadow-2xs">
            {memberRecords.length} Records
          </span>
        </div>

        {/* Categories List Cards */}
        <div className="space-y-2.5">
          {/* Health Timeline */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E5DEC9] shadow-2xs flex items-center justify-between hover:bg-gray-50 transition cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">
                  Health Timeline
                </h3>
                <p className="text-[10px] text-gray-500 font-medium">
                  View past records & visits
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>

          {/* Vaccinations */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E5DEC9] shadow-2xs flex items-center justify-between hover:bg-gray-50 transition cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Syringe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">Vaccinations</h3>
                <p className="text-[10px] text-gray-500 font-medium">
                  Track immunization
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>

          {/* Vitals History */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E5DEC9] shadow-2xs flex items-center justify-between hover:bg-gray-50 transition cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">Vitals History</h3>
                <p className="text-[10px] text-gray-500 font-medium">
                  BP, Sugar, Weight & more
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>

          {/* Reports & Prescriptions */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E5DEC9] shadow-2xs flex items-center justify-between hover:bg-gray-50 transition cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">
                  Reports & Prescriptions
                </h3>
                <p className="text-[10px] text-gray-500 font-medium">
                  All your documents
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>
        </div>

        {/* Member Medical Record History Feed */}
        <div>
          <h3 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider mb-2">
            Recent Activity for {activeMember?.name}
          </h3>

          <div className="space-y-2">
            {memberRecords.map((rec) => (
              <div
                key={rec.id}
                className="bg-white p-3 rounded-2xl border border-[#E5DEC9] shadow-2xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-900">
                    {rec.title}
                  </span>
                  <span className="text-[10px] font-semibold text-gray-500">
                    {rec.date}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 font-medium">
                  Doctor: {rec.doctor}
                </p>
                <p className="text-[10px] text-gray-500 italic bg-gray-50 p-2 rounded-xl">
                  "{rec.summary}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
