import React from 'react';
import { PredictionResult } from '../services/inferenceEngine';
import { LanguageCode, translationsData } from '../data/translations';
import knowledgeBaseData from '../data/knowledge_base.json';
import { useAdviceAudio } from '../hooks/useAdviceAudio';
import { StepAudioButton } from './StepAudioButton';
import {
  Volume2,
  VolumeX,
  Sprout,
  ShieldCheck,
  AlertCircle,
  Calendar,
  Info
} from 'lucide-react';

interface AdviceCardsProps {
  prediction: PredictionResult;
  currentLang: LanguageCode;
}

export const AdviceCards: React.FC<AdviceCardsProps> = ({
  prediction,
  currentLang
}) => {
  const t = translationsData[currentLang];
  const kb = knowledgeBaseData as any;
  const classEntry = kb.classes[prediction.classId];
  const translation = classEntry?.translations[currentLang] || classEntry?.translations['en'];

  // Initialize the custom hook for loading and playing local bundled audio per step
  const {
    playingStepId,
    isLoading,
    toggleStep,
    isPlaying,
    stopStep,
    statusNotice
  } = useAdviceAudio({
    currentLang,
    classId: prediction.classId
  });

  if (!classEntry || !translation) {
    return null;
  }

  // Full summary script for the top master audio bar
  const fullOverviewScript = `${translation.name}. Symptoms: ${translation.symptoms}. Likely cause: ${translation.cause}.`;

  return (
    <div className="w-full space-y-4">
      {/* Top Audio Playback Header Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#2E7D32]/10 text-[#2E7D32] flex items-center justify-center">
              <Volume2 className="w-5 h-5 text-[#2E7D32]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1F2933]">
                {t.audioNarration}
              </p>
              <p className="text-xs text-[#4B5563]">
                Tap Play/Stop on any step below or listen to the summary
              </p>
            </div>
          </div>

          <StepAudioButton
            isPlaying={isPlaying('full_summary')}
            isLoading={isLoading && playingStepId === 'full_summary'}
            onClick={() => toggleStep('full_summary', fullOverviewScript)}
            label="Summary"
          />
        </div>

        {/* Status Notice (e.g., Missing Voice Pack or Pending Kaonde/Luvale Field Recording) */}
        {statusNotice && (
          <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-[#8A5300] flex items-start gap-2 animate-in fade-in">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-medium leading-relaxed">{statusNotice}</p>
          </div>
        )}
      </div>

      {/* 1. Symptoms & Likely Cause Card with Individual Play/Stop Buttons */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
        {/* Symptoms Section */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h4 className="text-xs font-bold text-[#4B5563] uppercase tracking-wider">
              Visible Symptoms
            </h4>
            <StepAudioButton
              size="sm"
              isPlaying={isPlaying('symptoms')}
              isLoading={isLoading && playingStepId === 'symptoms'}
              onClick={() => toggleStep('symptoms', `Symptoms: ${translation.symptoms}`)}
              label="Listen"
            />
          </div>
          <p className="text-base text-[#1F2933] leading-relaxed">
            {translation.symptoms}
          </p>
        </div>

        {/* Likely Cause Section */}
        <div className="pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h4 className="text-xs font-bold text-[#4B5563] uppercase tracking-wider">
              Likely Cause
            </h4>
            <StepAudioButton
              size="sm"
              isPlaying={isPlaying('cause')}
              isLoading={isLoading && playingStepId === 'cause'}
              onClick={() => toggleStep('cause', `Likely cause: ${translation.cause}`)}
              label="Listen"
            />
          </div>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            {translation.cause}
          </p>
        </div>
      </div>

      {/* 2. Soil & Foliage Nutrients Needed (ONLY SHOWN FOR DEFICIENCIES) */}
      {classEntry.is_deficiency && translation.nutrients_needed && (
        <div className="bg-white rounded-2xl border-2 border-[#8A5300] p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[#8A5300]">
              <Sprout className="w-5 h-5 shrink-0" />
              <h4 className="text-base font-bold">
                {t.nutrientAdviceTitle}
              </h4>
            </div>
            <StepAudioButton
              size="sm"
              isPlaying={isPlaying('nutrients')}
              isLoading={isLoading && playingStepId === 'nutrients'}
              onClick={() =>
                toggleStep(
                  'nutrients',
                  `Soil nutrients needed: ${translation.nutrients_needed}`
                )
              }
              label="Listen"
            />
          </div>
          <p className="text-base text-[#1F2933] font-medium leading-relaxed bg-[#FFF8E1] p-3.5 rounded-xl border border-amber-200">
            {translation.nutrients_needed}
          </p>
        </div>
      )}

      {/* 3. Numbered Low-Cost Organic Remedies (EACH STEP HAS ITS OWN PLAY/STOP BUTTON) */}
      {translation.organic_treatments && translation.organic_treatments.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[#2E7D32]">
              <Sprout className="w-5 h-5 shrink-0" />
              <h4 className="text-lg font-bold text-[#1F2933]">
                {t.organicAdviceTitle}
              </h4>
            </div>
            <span className="text-xs text-[#4B5563] font-medium">
              {translation.organic_treatments.length} Action Steps
            </span>
          </div>

          <div className="space-y-3">
            {translation.organic_treatments.map((step: string, index: number) => {
              const stepId = `organic_step_${index}`;
              const isCurrentStepPlaying = isPlaying(stepId);
              const isCurrentStepLoading = isLoading && playingStepId === stepId;

              return (
                <div
                  key={index}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                    isCurrentStepPlaying
                      ? 'bg-[#FFF8E1] border-[#8A5300]'
                      : 'bg-[#F7F9F4] border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-7 h-7 rounded-full bg-[#2E7D32] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                      {index + 1}
                    </div>
                    <p className="text-base text-[#1F2933] font-normal leading-relaxed pt-0.5">
                      {step}
                    </p>
                  </div>

                  {/* Individual Play/Stop Button for this Step */}
                  <div className="self-end sm:self-center shrink-0">
                    <StepAudioButton
                      size="sm"
                      isPlaying={isCurrentStepPlaying}
                      isLoading={isCurrentStepLoading}
                      onClick={() => toggleStep(stepId, `Step ${index + 1}: ${step}`)}
                      label={`Step ${index + 1}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Safe Chemical Treatment Guidance */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-[#1F2933]">
            <ShieldCheck className="w-5 h-5 text-[#2E7D32] shrink-0" />
            <h4 className="text-lg font-bold text-[#1F2933]">
              {t.chemicalAdviceTitle}
            </h4>
          </div>
          <StepAudioButton
            size="sm"
            isPlaying={isPlaying('chemical_advice')}
            isLoading={isLoading && playingStepId === 'chemical_advice'}
            onClick={() => {
              const script = (translation.chemical_treatments || []).join('. ');
              toggleStep('chemical_advice', `Safe chemical guidance: ${script}`);
            }}
            label="Listen"
          />
        </div>

        <div className="p-4 rounded-xl bg-[#FFF8E1] border border-amber-300 space-y-2">
          {translation.chemical_treatments?.map((step: string, index: number) => (
            <p key={index} className="text-sm text-[#1F2933] font-medium flex items-start gap-2">
              <span className="text-[#8A5300] font-bold">•</span>
              <span>{step}</span>
            </p>
          ))}
          <p className="text-xs text-[#8A5300] font-semibold pt-1 border-t border-amber-200">
            {t.localExtensionOfficerNote}
          </p>
        </div>
      </div>

      {/* 5. Next Season Prevention Advice */}
      {translation.prevention && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-[#4B5563]">
              <Calendar className="w-4 h-4 text-[#2E7D32] shrink-0" />
              <h4 className="text-sm font-bold text-[#1F2933]">
                {t.preventionTitle}
              </h4>
            </div>
            <StepAudioButton
              size="sm"
              isPlaying={isPlaying('prevention')}
              isLoading={isLoading && playingStepId === 'prevention'}
              onClick={() =>
                toggleStep(
                  'prevention',
                  `Next season prevention: ${translation.prevention}`
                )
              }
              label="Listen"
            />
          </div>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            {translation.prevention}
          </p>
        </div>
      )}
    </div>
  );
};
