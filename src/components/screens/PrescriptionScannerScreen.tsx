import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Zap,
  Camera,
  Upload,
  ChevronRight,
  Loader2,
  X,
  RefreshCw,
  CheckCircle2,
  Image as ImageIcon,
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
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImageUri, setCapturedImageUri] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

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

  // Stop camera tracks on unmount or when camera turns off
  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  // Start live webcam / rear camera feed
  const startCamera = async () => {
    setCameraError(null);
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setIsCameraActive(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((err) => {
            console.warn('Video play error:', err);
          });
        }
      }, 100);
    } catch (err: any) {
      console.warn('getUserMedia camera stream failed, falling back to native file camera input:', err);
      setCameraError('Opening native camera selector...');
      stopCameraStream();
      // Fallback: trigger native camera input automatically
      cameraInputRef.current?.click();
    }
  };

  // Capture frame from active video stream
  const takeSnapshot = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedImageUri(dataUrl);
      stopCameraStream();
      processImageForOCR(dataUrl);
    }
  };

  const processImageForOCR = async (base64Data: string) => {
    setIsScanning(true);
    try {
      const res = await scanPrescriptionImage(base64Data, isOffline);
      setScanResult(res);
    } catch (err) {
      console.error('OCR scan error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setCapturedImageUri(result);
      processImageForOCR(result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FBF7EE] text-gray-800 animate-fadeIn">
      {/* Top Header */}
      <div className="p-3 bg-white border-b border-[#E5DEC9] flex items-center justify-between sticky top-0 z-20 shadow-xs">
        <button
          onClick={() => {
            stopCameraStream();
            onBack();
          }}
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
          title="Flashlight Toggle"
        >
          <Zap className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Hidden Camera Input for Native Camera Capture */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* Camera Viewfinder / Preview Box */}
        <div className="relative rounded-3xl overflow-hidden bg-stone-900 border-2 border-stone-300 p-2 shadow-inner flex flex-col items-center justify-center min-h-[250px]">
          {/* Live Camera Feed View */}
          {isCameraActive ? (
            <div className="relative w-full h-[240px] bg-black rounded-2xl overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Viewfinder Target Guidelines */}
              <div className="absolute inset-4 border-2 border-dashed border-emerald-400/70 rounded-xl pointer-events-none flex items-center justify-center">
                <span className="text-[10px] font-bold text-emerald-300 bg-black/60 px-2 py-0.5 rounded-full">
                  Align Prescription Paper
                </span>
              </div>

              {/* Live Shutter Action Controls */}
              <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-4 z-10">
                <button
                  onClick={stopCameraStream}
                  className="w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-xs hover:bg-black/80"
                >
                  <X className="w-5 h-5" />
                </button>

                <button
                  onClick={takeSnapshot}
                  className="w-14 h-14 rounded-full bg-white border-4 border-[#2E6B4F] flex items-center justify-center shadow-lg transform active:scale-90 transition"
                  title="Take Photo"
                >
                  <div className="w-10 h-10 rounded-full bg-[#2E6B4F]" />
                </button>
              </div>
            </div>
          ) : capturedImageUri ? (
            /* Show Captured Image Preview */
            <div className="relative w-full h-[220px] rounded-2xl overflow-hidden bg-stone-800">
              <img
                src={capturedImageUri}
                alt="Captured Prescription"
                className="w-full h-full object-contain"
              />
              <button
                onClick={() => {
                  setCapturedImageUri(null);
                  startCamera();
                }}
                className="absolute top-2 right-2 bg-black/70 text-white p-1.5 rounded-full hover:bg-black text-xs font-bold flex items-center gap-1 px-2.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>
            </div>
          ) : (
            /* Sample Prescription Paper Graphic */
            <div className="w-full bg-[#FFFDF8] border border-amber-200 rounded-2xl p-4 shadow-sm font-serif text-gray-800 space-y-2 relative">
              <div className="flex items-center justify-between border-b pb-1 text-xs">
                <span className="font-bold text-[#2E6B4F] text-sm">Rx</span>
                <span className="text-[10px] text-gray-500 font-sans">
                  Medical Prescription Scan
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
                <div className="absolute inset-0 bg-[#2E6B4F]/20 flex flex-col items-center justify-center gap-2 backdrop-blur-2xs rounded-2xl">
                  <Loader2 className="w-8 h-8 text-[#2E6B4F] animate-spin" />
                  <span className="text-xs font-bold text-[#2E6B4F] bg-white px-3 py-1 rounded-full shadow-sm">
                    Reading Prescription with AI...
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons Bar */}
          {!isCameraActive && (
            <div className="mt-3 flex items-center gap-3">
              <button
                onClick={startCamera}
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
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          )}
        </div>

        {/* Detected Medicines Container */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
              Detected Medicines
            </h2>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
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
