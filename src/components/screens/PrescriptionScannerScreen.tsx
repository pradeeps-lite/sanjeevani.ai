import React, { useState } from 'react';
import {
  ArrowLeft,
  Zap,
  Camera,
  Upload,
  CheckCircle2,
  ChevronRight,
  Pill,
  Loader2,
  FileText,
} from 'lucide-react';
import { ScreenType } from '../../types';
import { scanPrescriptionImage } from '../../services/api';

interface PrescriptionScannerScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenType) => void;
  isOffline: boolean;
}

export const PrescriptionScannerScreen: React.FC<PrescriptionScannerScreenProps> = ({
  onBack,
  onNavigate,
  isOffline,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [scanResult, setScanResult] = useState({
    doctorName: 'Dr. R. Kumar',
    regNumber: 'Reg. No. 12345',
    detectedMedicines: [
      {
        id: '1',
        name: 'Tab. Paracetamol 650mg',
        category: 'Pain reliever / Fever reducer',
        timing: '1-1-1',
        instructions: '1-1-1 after food',
      },
      {
        id: '2',
        name: 'Cap. Amoxicillin 500mg',
        category: 'Antibiotic',
        timing: '1-1-1',
        instructions: '1-1-1 after food',
      },
    ],
  });

  const handleCaptureOrUpload = async (file?: File) => {
    setIsScanning(true);
    try {
      let base64 = '';
      if (file) {
        base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      }

      const res = await scanPrescriptionImage(base64, isOffline);
      setScanResult(res);
    } catch (err) {
      console.error('OCR scan failed:', err);
    } finally {
      setIsScanning(false);
    }
  };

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
        <h1 className="text-sm font-black text-gray-900">Prescription Scanner</h1>
        <button
          onClick={() => setFlashOn(!flashOn)}
          className={`p-1.5 rounded-full transition ${
            flashOn ? 'bg-amber-100 text-amber-700' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Zap className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Camera Viewfinder Box with Prescription Document Graphic */}
        <div className="relative rounded-3xl overflow-hidden bg-stone-100 border-2 border-stone-300 p-4 shadow-inner flex flex-col items-center justify-center min-h-[220px]">
          {/* Corner Guides */}
          <div className="absolute top-3 left-3 w-6 h-6 border-t-4 border-l-4 border-[#2E6B4F] rounded-tl-lg" />
          <div className="absolute top-3 right-3 w-6 h-6 border-t-4 border-r-4 border-[#2E6B4F] rounded-tr-lg" />
          <div className="absolute bottom-3 left-3 w-6 h-6 border-b-4 border-l-4 border-[#2E6B4F] rounded-bl-lg" />
          <div className="absolute bottom-3 right-3 w-6 h-6 border-b-4 border-r-4 border-[#2E6B4F] rounded-br-lg" />

          {/* Sample Prescription Paper Graphic */}
          <div className="w-full bg-[#FFFDF8] border border-amber-200 rounded-2xl p-4 shadow-sm font-serif text-gray-800 space-y-2 relative">
            <div className="flex items-center justify-between border-b pb-1 text-xs">
              <span className="font-bold text-[#2E6B4F] text-sm">Rx</span>
              <span className="text-[10px] text-gray-500 font-sans">
                Kalyanpur PHC
              </span>
            </div>

            <div className="space-y-1.5 py-1 text-xs">
              <div className="flex justify-between items-center font-sans">
                <span className="font-bold text-gray-900">
                  Tab. Paracetamol 650mg
                </span>
                <span className="text-xs font-bold text-[#2E6B4F] bg-emerald-50 px-2 py-0.5 rounded">
                  1-1-1
                </span>
              </div>

              <div className="flex justify-between items-center font-sans">
                <span className="font-bold text-gray-900">
                  Cap. Amoxicillin 500mg
                </span>
                <span className="text-xs font-bold text-[#2E6B4F] bg-emerald-50 px-2 py-0.5 rounded">
                  1-1-1
                </span>
              </div>
            </div>

            <div className="pt-2 border-t text-[10px] text-right text-gray-600 font-sans">
              <p className="font-bold">{scanResult.doctorName}</p>
              <p className="text-gray-400">{scanResult.regNumber}</p>
            </div>

            {/* Scanning Beam Overlay if active */}
            {isScanning && (
              <div className="absolute inset-0 bg-[#2E6B4F]/10 flex flex-col items-center justify-center gap-2 backdrop-blur-2xs rounded-2xl">
                <Loader2 className="w-8 h-8 text-[#2E6B4F] animate-spin" />
                <span className="text-xs font-bold text-[#2E6B4F] bg-white px-3 py-1 rounded-full shadow-sm">
                  Reading Prescription with AI...
                </span>
              </div>
            )}
          </div>

          {/* Camera Capture & Upload Buttons */}
          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={() => handleCaptureOrUpload()}
              className="px-4 py-2 bg-[#2E6B4F] text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-[#23533E] transition active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <span>Capture Photo</span>
            </button>

            <label className="px-4 py-2 bg-white text-gray-800 border border-[#E5DEC9] rounded-full text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:bg-gray-50 transition cursor-pointer active:scale-95">
              <Upload className="w-4 h-4 text-gray-600" />
              <span>Upload Doc</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleCaptureOrUpload(e.target.files[0]);
                }}
              />
            </label>
          </div>
        </div>

        {/* Detected Medicines Container */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
              Detected Medicines
            </h2>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
              94% Confidence
            </span>
          </div>

          <div className="space-y-2.5">
            {scanResult.detectedMedicines.map((med, idx) => (
              <div
                key={idx}
                className="bg-white p-3.5 rounded-2xl border border-[#E5DEC9] shadow-2xs flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-900">
                      {med.name}
                    </h3>
                    <p className="text-[10px] text-gray-500 font-medium">
                      {med.category}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#2E6B4F] bg-[#E2F0E8] px-2.5 py-1 rounded-lg">
                    {med.timing}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA Button */}
      <div className="p-3 bg-white border-t border-[#E5DEC9] sticky bottom-0">
        <button
          onClick={() => onNavigate('medicine-reminder')}
          className="w-full py-3.5 bg-[#2E6B4F] hover:bg-[#23533E] text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 text-sm transition active:scale-98"
        >
          <span>View Full Details</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
