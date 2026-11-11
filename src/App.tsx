import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CropSelector } from './components/CropSelector';
import { CameraScanner } from './components/CameraScanner';
import { CropMismatchModal } from './components/CropMismatchModal';
import { DiagnosisResult } from './components/DiagnosisResult';
import { AdviceCards } from './components/AdviceCards';
import { KnowledgeBase } from './components/KnowledgeBase';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ToolsPortal } from './tools/ToolsPortal';
import {
  CropType,
  PredictionResult,
  runCropInference
} from './services/inferenceEngine';
import { LanguageCode, translationsData } from './data/translations';
import { Camera, BookOpen, ArrowLeft, Leaf } from 'lucide-react';

export default function App() {
  const [currentLang, setCurrentLang] = useState<LanguageCode>('en');
  const [selectedCrop, setSelectedCrop] = useState<CropType>('maize');
  const [activeTab, setActiveTab] = useState<'scanner' | 'knowledge'>('scanner');
  const [isInTools, setIsInTools] = useState(false);

  // Scan & Inference State
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pendingMismatch, setPendingMismatch] = useState<PredictionResult['cropMismatch'] | null>(null);

  // Knowledge base condition drawer
  const [viewingConditionId, setViewingConditionId] = useState<string | null>(null);

  // Online status
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle new image capture
  const handleCapture = async (imageDataUrl: string) => {
    setCurrentImage(imageDataUrl);
    setIsAnalyzing(true);
    setPrediction(null);
    setPendingMismatch(null);

    try {
      const result = await runCropInference(imageDataUrl, selectedCrop);
      // Check if unmasked crop mismatch exceeds margin
      if (result.cropMismatch) {
        setPendingMismatch(result.cropMismatch);
        setPrediction(result);
      } else {
        setPrediction(result);
      }
    } catch (err) {
      console.error('Inference error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Mismatch Modal Handlers
  const handleConfirmOriginalCrop = () => {
    setPendingMismatch(null);
  };

  const handleSwitchToDetectedCrop = async () => {
    if (!pendingMismatch || !currentImage) return;
    const newCrop = pendingMismatch.detectedCrop;
    setSelectedCrop(newCrop);
    setPendingMismatch(null);
    setIsAnalyzing(true);

    try {
      // Re-run inference with newly confirmed crop
      const newResult = await runCropInference(currentImage, newCrop);
      setPrediction(newResult);
    } catch (err) {
      console.error('Re-inference error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRetake = () => {
    setCurrentImage(null);
    setPrediction(null);
    setPendingMismatch(null);
  };

  const handleOpenConditionFromKB = (classId: string) => {
    setViewingConditionId(classId);
  };

  const t = translationsData[currentLang];

  // If user navigated to extension / developer tools portal
  if (isInTools) {
    return <ToolsPortal onBackToApp={() => setIsInTools(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#F7F9F4] text-[#1F2933] flex flex-col font-sans">
      {/* Header with language switcher, offline status, and tools shortcut */}
      <Header
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        isOnline={isOnline}
        onOpenTools={() => setIsInTools(true)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Responsive Body Container */}
      <main className="flex-1 max-w-xl w-full mx-auto p-4 sm:p-5 space-y-5 pb-24">
        {/* Offline notice when disconnected */}
        {!isOnline && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-[#8A5300] font-semibold flex items-center justify-between shadow-xs">
            <span>Offline Mode Active — Running on-device model with cached local knowledge.</span>
          </div>
        )}

        {/* Translation Draft Notice for Kaonde or Luvale */}
        {(currentLang === 'kqn' || currentLang === 'lue') && (
          <div className="p-2.5 rounded-xl bg-[#FFF8E1] border border-amber-300 text-center">
            <span className="text-xs font-semibold text-[#8A5300]">
              * Draft Translation, Community Field Review Required
            </span>
          </div>
        )}

        {/* VIEW 1: FIELD SCANNER TAB */}
        {activeTab === 'scanner' && (
          <>
            {/* Step 1: Crop Selection (Only shown before diagnosis or when retaking) */}
            {!prediction && (
              <CropSelector
                selectedCrop={selectedCrop}
                onSelectCrop={setSelectedCrop}
                currentLang={currentLang}
              />
            )}

            {/* Step 2: Camera Scanner Viewfinder */}
            {!prediction && (
              <CameraScanner
                currentLang={currentLang}
                onCapture={handleCapture}
                isAnalyzing={isAnalyzing}
              />
            )}

            {/* Step 3: Diagnosis Results & Recommendations */}
            {prediction && (
              <div className="space-y-4 animate-in fade-in duration-300">
                {/* Captured Image Thumbnail & Crop Pill */}
                {currentImage && (
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 shadow-xs">
                    <img
                      src={currentImage}
                      alt="Scanned Leaf"
                      className="w-14 h-14 rounded-lg object-cover border border-gray-300 shrink-0"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-[#1F2933]">
                        Scanned {t.cropLabels[selectedCrop]} Leaf
                      </p>
                      <p className="text-[#4B5563] text-[11px]">
                        Dual-pass inference latency: <span className="font-semibold tabular-nums text-[#2E7D32]">{prediction.latencyMs}ms</span>
                      </p>
                    </div>
                  </div>
                )}

                {/* Primary Diagnosis Result Card */}
                <DiagnosisResult
                  prediction={prediction}
                  currentLang={currentLang}
                  onRetake={handleRetake}
                />

                {/* Actionable Recommendations (only if confidence is acceptable and not a leaf guardrail) */}
                {!prediction.isLowConfidence && (
                  <AdviceCards
                    prediction={prediction}
                    currentLang={currentLang}
                  />
                )}
              </div>
            )}

            {/* Crop Mismatch Modal (Triggered when unmasked model predicts another crop) */}
            {pendingMismatch && (
              <CropMismatchModal
                selectedCrop={pendingMismatch.selectedCrop}
                detectedCrop={pendingMismatch.detectedCrop}
                margin={pendingMismatch.margin}
                currentLang={currentLang}
                onConfirmSelected={handleConfirmOriginalCrop}
                onSwitchToDetected={handleSwitchToDetectedCrop}
              />
            )}

            {/* PWA Install Banner */}
            <div className="pt-2">
              <PWAInstallButton />
            </div>
          </>
        )}

        {/* VIEW 2: KNOWLEDGE BASE BROWSER TAB */}
        {activeTab === 'knowledge' && (
          <div className="space-y-4">
            {viewingConditionId ? (
              <div className="space-y-4 animate-in fade-in duration-200">
                <button
                  onClick={() => setViewingConditionId(null)}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#2E7D32] hover:text-[#1B5E20] p-2 rounded-lg bg-white border border-gray-200 touch-target"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Disease Library</span>
                </button>

                <AdviceCards
                  prediction={{
                    classId: viewingConditionId,
                    confidence: 100,
                    crop: 'maize',
                    isGuardrail: false,
                    isLowConfidence: false,
                    top3: [],
                    unmaskedTopClass: viewingConditionId,
                    unmaskedConfidence: 100,
                    latencyMs: 0
                  }}
                  currentLang={currentLang}
                />
              </div>
            ) : (
              <KnowledgeBase
                currentLang={currentLang}
                onSelectCondition={handleOpenConditionFromKB}
              />
            )}
          </div>
        )}
      </main>

      {/* Persistent Bottom Ergonomic Thumb Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-lg">
        <div className="max-w-xl mx-auto grid grid-cols-2 h-16 items-center px-4">
          <button
            onClick={() => {
              setActiveTab('scanner');
              setViewingConditionId(null);
            }}
            className={`flex flex-col items-center justify-center h-full transition-colors touch-target ${
              activeTab === 'scanner'
                ? 'text-[#2E7D32] font-bold'
                : 'text-[#4B5563] hover:text-[#1F2933]'
            }`}
          >
            <Camera className={`w-5 h-5 ${activeTab === 'scanner' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[11px] mt-1 font-medium">Field Scanner</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('knowledge');
            }}
            className={`flex flex-col items-center justify-center h-full transition-colors touch-target ${
              activeTab === 'knowledge'
                ? 'text-[#2E7D32] font-bold'
                : 'text-[#4B5563] hover:text-[#1F2933]'
            }`}
          >
            <BookOpen className={`w-5 h-5 ${activeTab === 'knowledge' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[11px] mt-1 font-medium">{t.stepKnowledgeBase}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
