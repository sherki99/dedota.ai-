'use client';

// ============================================
// WarningsPanel - DEDOTTO.ai
// Devils Advocate Warning Display Component
// ============================================

import { useState } from 'react';
import type { Warning, SeveritaWarning } from '@/types';

interface WarningsPanelProps {
  warnings: Warning[];
  className?: string;
}

// ============================================
// CONFIGURATION
// ============================================

const SEVERITY_CONFIG: Record<SeveritaWarning, {
  icon: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  iconColor: string;
  label: string;
}> = {
  error: {
    icon: '!',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-800',
    iconColor: 'bg-red-500',
    label: 'Errore',
  },
  warning: {
    icon: '!',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-800',
    iconColor: 'bg-amber-500',
    label: 'Attenzione',
  },
  info: {
    icon: 'i',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-800',
    iconColor: 'bg-blue-500',
    label: 'Info',
  },
};

// ============================================
// COMPONENT
// ============================================

export default function WarningsPanel({ warnings, className = '' }: WarningsPanelProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  if (!warnings || warnings.length === 0) {
    return null;
  }

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const errorCount = warnings.filter(w => w.severita === 'error').length;
  const warningCount = warnings.filter(w => w.severita === 'warning').length;
  const infoCount = warnings.filter(w => w.severita === 'info').length;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-[#111827] flex items-center gap-2">
          <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Avvertenze Devils Advocate
        </h3>
        <div className="flex items-center gap-2 text-sm">
          {errorCount > 0 && (
            <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full font-medium">
              {errorCount} errori
            </span>
          )}
          {warningCount > 0 && (
            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-medium">
              {warningCount} avvisi
            </span>
          )}
          {infoCount > 0 && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
              {infoCount} info
            </span>
          )}
        </div>
      </div>

      {/* Warnings List */}
      <div className="space-y-3">
        {warnings.map((warning) => {
          const config = SEVERITY_CONFIG[warning.severita];
          const isExpanded = expandedIds.has(warning.id);

          return (
            <div
              key={warning.id}
              className={`${config.bgColor} ${config.borderColor} border rounded-xl overflow-hidden transition-all`}
            >
              {/* Warning Header (always visible) */}
              <button
                onClick={() => toggleExpand(warning.id)}
                className="w-full p-4 flex items-start gap-3 text-left"
              >
                {/* Icon */}
                <div className={`w-6 h-6 ${config.iconColor} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <span className="text-white text-xs font-bold">
                    {config.icon}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-medium ${config.textColor} opacity-70`}>
                      {config.label}
                    </span>
                    {warning.detrazioneId && (
                      <span className="text-xs text-gray-500 bg-white/50 px-2 py-0.5 rounded">
                        {warning.detrazioneId}
                      </span>
                    )}
                  </div>
                  <h4 className={`font-semibold ${config.textColor}`}>
                    {warning.titolo}
                  </h4>
                  <p className={`text-sm ${config.textColor} opacity-80 mt-1`}>
                    {warning.messaggio}
                  </p>
                </div>

                {/* Expand Icon */}
                <svg
                  className={`w-5 h-5 ${config.textColor} opacity-50 transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Expanded Content (suggestion) */}
              {isExpanded && (
                <div className={`px-4 pb-4 pt-0 border-t ${config.borderColor}`}>
                  <div className="bg-white/60 rounded-lg p-3 mt-3">
                    <div className="flex items-start gap-2">
                      <svg className={`w-4 h-4 ${config.textColor} opacity-70 mt-0.5 flex-shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      <div>
                        <p className={`text-xs font-medium ${config.textColor} opacity-70 mb-1`}>
                          Suggerimento
                        </p>
                        <p className={`text-sm ${config.textColor}`}>
                          {warning.suggerimento}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Note */}
      <p className="text-xs text-gray-500 text-center mt-4">
        Questi avvisi sono generati automaticamente per aiutarti a evitare errori comuni.
        <br />
        Per dubbi, consulta sempre un professionista (CAF o commercialista).
      </p>
    </div>
  );
}
