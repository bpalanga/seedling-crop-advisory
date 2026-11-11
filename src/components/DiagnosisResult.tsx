import React from 'react';
import { PredictionResult } from '../services/inferenceEngine';
import { LanguageCode, translationsData } from '../data/translations';
import knowledgeBaseData from '../data/knowledge_base.json';
import { CheckCircle2, AlertTriangle, ShieldAlert, RotateCcw, HelpCircle } from 'lucide-react';

interface DiagnosisResultProps {
  prediction: PredictionResult;
  currentLang: LanguageCode;
  onRetake: () => void;
}

export const DiagnosisResult: React.FC<DiagnosisResultProps> = ({
  prediction,
  currentLang,
  onRetake
}) => {
  const t = translationsData[currentLang];
  const kb = knowledgeBaseData as any;
  const classEntry = kb.classes[prediction.classId];
  const translation = classEntry?.translations[currentLang] || classEntry?.translations['en'];

  const diseaseName = translation?.name || prediction.classId.replace(/_/g, ' ');
  const statusLevel = classEntry?.status_level || (prediction.isGuardrail ? 'warning' : 'disease');

  // Status Styling Configuration with explicit icon + label pairings
  const getStatusConfig = () => {
    if (prediction.isLowConfidence || prediction.isGuardrail) {
      return {
        label: t.guardrailTitle,
        icon: AlertTriangle,
        bg: 'bg-[#FFF8E1]',
        border: 'border-[#8A5300]',
        textColor: 'text-[#8A5300]',
        badgeBg: 'bg-[#8A5300] text-white',
        statusText: t.warningStatus
      };
    }

    if (statusLevel === 'healthy') {
      return {
        label: t.healthyStatus,
        icon: CheckCircle2,
        bg: 'bg-[#E8F5E9]',
        border: 'border-[#2E7D32]',
        textColor: 'text-[#2E7D32]',
        badgeBg: 'bg-[#2E7D32] text-white',
        statusText: t.healthyStatus
      };
    }

    if (statusLevel === 'warning') {
      return {
        label: t.warningStatus,
        icon: AlertTriangle,
        bg: 'bg-[#FFF8E1]',
        border: 'border-[#8A5300]',
        textColor: 'text-[#8A5300]',
        badgeBg: 'bg-[#8A5300] text-white',
        statusText: t.warningStatus
      };
    }

    return {
      label: t.diseaseStatus,
      icon: ShieldAlert,
      bg: 'bg-[#FFEBEE]',
      border: 'border-[#D32F2F]',
      textColor: 'text-[#D32F2F]',
      badgeBg: 'bg-[#D32F2F] text-white',
      statusText: t.diseaseStatus
    };
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  return (
    <div className="w-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-5">
      {/* Top Status Header */}
      <div className={`p-4 rounded-xl border-2 ${statusConfig.border} ${statusConfig.bg} mb-4`}>
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <StatusIcon className={`w-6 h-6 ${statusConfig.textColor} shrink-0`} />
            <span className={`text-xs uppercase tracking-wider font-bold ${statusConfig.textColor}`}>
              {statusConfig.statusText}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#1F2933]">
            <span className="font-medium text-[#4B5563]">Confidence:</span>
            <span className="font-bold text-base tabular-nums">
              {prediction.confidence}%
            </span>
          </div>
        </div>

        {/* Big Disease / Diagnosis Title */}
        <h3 className="text-2xl font-bold text-[#1F2933] leading-tight mb-1">
          {diseaseName}
        </h3>

        {/* Translation review badge if Kaonde, Luvale, or Swahili */}
        {translation?.review_status && translation.review_status !== 'Verified' && (
          <p className="text-[11px] text-[#8A5300] font-medium mt-1">
            * {translation.review_status}
          </p>
        )}
      </div>

      {/* Guardrail Rejection Screen if <70% or not_a_leaf */}
      {prediction.isLowConfidence ? (
        <div className="p-4 rounded-xl bg-[#F7F9F4] border border-gray-300 mb-4">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-[#8A5300] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-[#1F2933] mb-1">
                {t.guardrailTitle}
              </h4>
              <p className="text-sm text-[#4B5563] leading-relaxed mb-3">
                {t.guardrailMessage}
              </p>
              <button
                onClick={onRetake}
                className="py-2.5 px-4 rounded-xl bg-[#F9A825] hover:bg-[#f59e0b] active:scale-[0.98] transition-transform text-[#1F2933] font-bold text-sm flex items-center gap-2 shadow-sm touch-target"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.retakePhoto}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Top 3 Predictions Bar */
        <div className="mb-4">
          <p className="text-xs font-bold text-[#4B5563] uppercase tracking-wider mb-2">
            {t.topPredictions}
          </p>
          <div className="flex flex-col gap-2">
            {prediction.top3.map((pred, i) => {
              const predCls = kb.classes[pred.classId];
              const predTrans = predCls?.translations[currentLang] || predCls?.translations['en'];
              const predName = predTrans?.name || pred.labelEn;
              const isTop = i === 0;

              return (
                <div key={pred.classId} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className={`truncate font-medium ${isTop ? 'text-[#1F2933] font-bold' : 'text-[#4B5563]'}`}>
                      {predName}
                    </span>
                    <span className="font-bold tabular-nums text-[#1F2933] shrink-0 ml-2">
                      {pred.confidence}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isTop ? 'bg-[#2E7D32]' : 'bg-[#A5D6A7]'
                      }`}
                      style={{ width: `${Math.min(pred.confidence, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Retake Button if confidence is acceptable */}
      {!prediction.isLowConfidence && (
        <button
          onClick={onRetake}
          className="w-full py-2.5 px-4 rounded-xl border border-gray-300 hover:bg-[#F7F9F4] text-xs font-semibold text-[#1F2933] flex items-center justify-center gap-2 transition-colors touch-target"
        >
          <RotateCcw className="w-4 h-4 text-[#2E7D32]" />
          <span>{t.retakePhoto}</span>
        </button>
      )}
    </div>
  );
};
