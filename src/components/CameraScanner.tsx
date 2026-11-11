import React, { useRef, useState, useEffect } from 'react';
import { LanguageCode, translationsData } from '../data/translations';
import { Camera, RefreshCw, Upload, Sparkles, AlertCircle } from 'lucide-react';

interface CameraScannerProps {
  currentLang: LanguageCode;
  onCapture: (imageDataUrl: string) => void;
  isAnalyzing: boolean;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({
  currentLang,
  onCapture,
  isAnalyzing
}) => {
  const t = translationsData[currentLang];
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample leaf presets so farmers or evaluators can test immediately with real authentic photos
  const sampleLeaves = [
    {
      id: 'maize_faw',
      title: 'Maize: Armyworm',
      crop: 'maize',
      url: '/samples/maize_armyworm.jpg'
    },
    {
      id: 'cassava_cmd',
      title: 'Cassava: Mosaic',
      crop: 'cassava',
      url: '/samples/cassava_mosaic.jpg'
    },
    {
      id: 'tomato_blight',
      title: 'Tomato: Blight',
      crop: 'tomato',
      url: '/samples/tomato_blight.jpg'
    },
    {
      id: 'weed_ground',
      title: 'Non-Leaf: Ground',
      crop: 'none',
      url: '/samples/not_a_leaf.jpg'
    }
  ];

  // Start camera stream
  const startCamera = async (mode: 'environment' | 'user') => {
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      setCameraError(null);
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setIsCameraActive(true);
    } catch (err) {
      console.warn('Camera stream error:', err);
      setCameraError('Camera access not available or permission denied. You can still test with sample leaves or upload from your gallery.');
      setIsCameraActive(false);
    }
  };

  useEffect(() => {
    // Attempt camera start if mediaDevices is supported
    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      startCamera(facingMode);
    } else {
      setCameraError('Camera not supported by browser.');
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode]);

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Capture current frame from video stream
  const handleSnap = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      onCapture(dataUrl);
    }
  };

  // Handle image upload from file picker
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        onCapture(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-bold text-[#1F2933] flex items-center gap-1.5">
          <Camera className="w-5 h-5 text-[#2E7D32]" />
          {t.stepScanLeaf}
        </h2>
        {isCameraActive && (
          <button
            onClick={toggleCamera}
            className="flex items-center gap-1 text-xs text-[#2E7D32] font-semibold px-2.5 py-1 rounded-lg border border-[#A5D6A7] hover:bg-[#F7F9F4] touch-target"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t.switchCamera}
          </button>
        )}
      </div>

      {/* Viewfinder Canvas */}
      <div className="relative aspect-[4/3] w-full rounded-xl bg-black overflow-hidden flex items-center justify-center">
        {isCameraActive ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="p-6 text-center text-white/80 max-w-sm">
            <Camera className="w-12 h-12 mx-auto text-[#A5D6A7] mb-2 opacity-80" />
            <p className="text-sm font-medium mb-2">Camera Viewfinder</p>
            {cameraError && (
              <p className="text-xs text-amber-300 bg-black/50 p-2 rounded-lg border border-amber-500/30">
                {cameraError}
              </p>
            )}
          </div>
        )}

        {/* Optical Leaf Alignment Overlay */}
        <div className="pointer-events-none absolute inset-0 border-2 border-white/20 m-4 rounded-xl flex items-center justify-center">
          <div className="w-48 h-56 border-2 border-dashed border-[#F9A825] rounded-3xl flex flex-col items-center justify-between p-3 bg-black/10">
            <span className="text-[10px] uppercase tracking-wider font-bold text-white bg-black/60 px-2 py-0.5 rounded">
              Center Leaf
            </span>
            <div className="w-8 h-8 rounded-full border border-white/60 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-[#F9A825]" />
            </div>
            <span className="text-[10px] text-white/90 bg-black/60 px-2 py-0.5 rounded text-center">
              Avoid Direct Glare
            </span>
          </div>
        </div>

        {/* Scanning Spinner Overlay */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-white z-10">
            <RefreshCw className="w-10 h-10 text-[#F9A825] animate-spin mb-3" />
            <p className="text-base font-bold text-white">{t.scanning}</p>
          </div>
        )}
      </div>

      {/* Viewfinder Tip */}
      <p className="text-xs text-[#4B5563] mt-2 mb-3 text-center">
        {t.viewfinderTip}
      </p>

      {/* Primary Action Buttons */}
      <div className="flex flex-col gap-2.5">
        {/* Massive 56px Primary Amber Capture Button */}
        <button
          onClick={handleSnap}
          disabled={isAnalyzing}
          className="w-full h-14 rounded-xl bg-[#F9A825] hover:bg-[#f59e0b] active:scale-[0.98] transition-transform text-[#1F2933] font-bold text-lg flex items-center justify-center gap-2.5 shadow-md shadow-amber-900/10 touch-target"
        >
          <Camera className="w-6 h-6 text-[#1F2933]" />
          <span>{t.takePhoto}</span>
        </button>

        {/* Gallery Upload Option */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isAnalyzing}
          className="w-full py-2.5 px-4 rounded-xl border border-gray-300 text-sm font-semibold text-[#1F2933] hover:bg-[#F7F9F4] flex items-center justify-center gap-2 transition-colors touch-target"
        >
          <Upload className="w-4 h-4 text-[#2E7D32]" />
          <span>{t.chooseGallery}</span>
        </button>
      </div>

      {/* Quick Test Sample Leaves for Evaluation */}
      <div className="mt-4 pt-3 border-t border-gray-100">
        <p className="text-xs font-semibold text-[#4B5563] mb-2 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#2E7D32]" />
          Instant Field Test Samples (Tap to Scan):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {sampleLeaves.map((leaf) => (
            <button
              key={leaf.id}
              onClick={() => onCapture(leaf.url)}
              disabled={isAnalyzing}
              className="p-2 text-left rounded-lg border border-gray-200 bg-[#F7F9F4] hover:border-[#2E7D32] hover:bg-white text-xs transition-colors flex items-center gap-1.5 touch-target"
            >
              <img
                src={leaf.url}
                alt={leaf.title}
                className="w-7 h-7 rounded object-cover border border-gray-300 shrink-0"
              />
              <span className="font-semibold text-[#1F2933] truncate">
                {leaf.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
