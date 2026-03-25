/**
 * Disclaimer Components - DEDOTTO.ai
 * Componenti React pronti per l'uso
 */

import React from 'react';

// ============================================
// DISCLAIMER FOOTER (per tutte le pagine)
// ============================================

export function DisclaimerFooter() {
  return (
    <footer className="mt-8 py-6 border-t border-gray-200 text-center text-xs text-gray-500">
      <p className="max-w-2xl mx-auto px-4">
        DEDOTTO.ai è uno strumento informativo gratuito che fornisce stime
        indicative sulle possibili detrazioni IRPEF 2026. NON costituisce
        consulenza fiscale e NON sostituisce CAF o commercialista.
        I dati vengono elaborati secondo il GDPR e cancellati dopo l'uso.
      </p>
      <div className="mt-4 space-x-4">
        <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>
        <a href="/terms" className="text-blue-600 hover:underline">Termini di Servizio</a>
      </div>
    </footer>
  );
}

// ============================================
// BANNER PRIVACY (pagina upload)
// ============================================

export function PrivacyBanner() {
  return (
    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4">
      <div className="flex items-start gap-3">
        <span className="text-xl">🔒</span>
        <div>
          <p className="text-sm font-medium text-blue-800">I tuoi dati sono al sicuro</p>
          <p className="text-xs text-blue-600 mt-1">
            L'immagine viene analizzata e cancellata immediatamente.
            Non conserviamo né trasmettiamo le tue informazioni.
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================
// NOTA INDICATIVA (sopra risultati)
// ============================================

export function NotaIndicativa() {
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
      <p className="text-xs text-yellow-800">
        ⚠️ <strong>Ricorda:</strong> questi sono calcoli indicativi basati sulla
        normativa IRPEF 2026. Per la dichiarazione ufficiale, consulta sempre
        un CAF o commercialista.
      </p>
    </div>
  );
}

// ============================================
// DISCLAIMER RISULTATI (sotto totale)
// ============================================

export function DisclaimerRisultati() {
  return (
    <div className="mt-4 p-4 bg-gray-50 rounded-xl text-xs text-gray-600">
      <p className="font-medium text-gray-700 mb-2">💡 Nota importante</p>
      <p>
        Il totale recuperabile è una stima. L'importo effettivo dipende dalla
        tua situazione fiscale complessiva (reddito, altre detrazioni, capienza
        IRPEF). Consulta un professionista per il calcolo esatto.
      </p>
    </div>
  );
}

// ============================================
// DISCLAIMER PDF (prima del download)
// ============================================

export function DisclaimerPreDownload() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
      <p className="text-sm text-blue-800">
        📄 Il documento che stai per scaricare è <strong>puramente informativo</strong>.
      </p>
      <p className="text-xs text-blue-600 mt-2">
        Portalo al CAF insieme agli scontrini originali per l'inserimento
        nella dichiarazione dei redditi.
      </p>
    </div>
  );
}

// ============================================
// FLAG VERIFICA (riga tabella)
// ============================================

export function FlagVerifica({ motivo }: { motivo?: string }) {
  return (
    <div className="inline-flex items-center gap-1 text-xs text-yellow-700 bg-yellow-100 px-2 py-1 rounded">
      <span>⚠️</span>
      <span>{motivo || 'Verifica con CAF'}</span>
    </div>
  );
}

// ============================================
// ERROR MESSAGES
// ============================================

interface ErrorMessageProps {
  type: 'ocr-failed' | 'no-detrazione' | 'offline' | 'generic' | 'too-large';
  onRetry?: () => void;
  onManualInput?: () => void;
}

export function ErrorMessage({ type, onRetry, onManualInput }: ErrorMessageProps) {
  const messages = {
    'ocr-failed': {
      icon: '😕',
      title: 'Non siamo riusciti a leggere lo scontrino',
      description: "L'immagine potrebbe essere sfocata o poco illuminata.",
      suggestion: 'Prova a scattare una nuova foto con luce migliore.',
    },
    'no-detrazione': {
      icon: '🔍',
      title: 'Nessuna detrazione riconosciuta',
      description: "Lo scontrino potrebbe non contenere spese detraibili, oppure l'importo è sotto la franchigia.",
      suggestion: 'Le spese sanitarie hanno una franchigia di 129,11€ annui.',
    },
    'offline': {
      icon: '📴',
      title: 'Sei offline',
      description: "DEDOTTO.ai ha bisogno di internet per analizzare gli scontrini.",
      suggestion: 'Riprova quando sei connesso. Non salviamo mai i tuoi dati.',
    },
    'generic': {
      icon: '⚠️',
      title: 'Qualcosa è andato storto',
      description: 'Stiamo lavorando per risolvere il problema.',
      suggestion: 'Riprova tra qualche minuto.',
    },
    'too-large': {
      icon: '📷',
      title: 'Immagine troppo grande',
      description: 'Il file supera i 5MB.',
      suggestion: "Prova a scattare la foto direttamente dall'app.",
    },
  };

  const msg = messages[type];

  return (
    <div className="text-center py-8 px-4">
      <div className="text-5xl mb-4">{msg.icon}</div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{msg.title}</h3>
      <p className="text-gray-600 text-sm mb-2">{msg.description}</p>
      <p className="text-gray-500 text-xs mb-6">{msg.suggestion}</p>

      <div className="space-y-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium"
          >
            Riprova
          </button>
        )}
        {onManualInput && (
          <button
            onClick={onManualInput}
            className="w-full py-3 border border-gray-300 rounded-xl text-gray-600"
          >
            Inserisci manualmente
          </button>
        )}
      </div>

      <p className="mt-6 text-xs text-gray-400">
        I calcoli sono sempre indicativi - consulta il CAF per la dichiarazione ufficiale.
      </p>
    </div>
  );
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

interface ToastProps {
  message: string;
  type: 'info' | 'success' | 'warning';
}

export function Toast({ message, type }: ToastProps) {
  const styles = {
    info: 'bg-blue-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-500',
  };

  return (
    <div className={`fixed bottom-4 left-4 right-4 ${styles[type]} text-white px-4 py-3 rounded-xl shadow-lg`}>
      <p className="text-sm">{message}</p>
    </div>
  );
}

// Messaggi toast predefiniti
export const TOAST_MESSAGES = {
  uploadStarted: '⏳ Analisi in corso... I dati verranno cancellati dopo l\'elaborazione.',
  uploadComplete: '✅ Analisi completata! Ricorda: i calcoli sono indicativi.',
  pdfReady: '📄 PDF pronto! Portalo al CAF con gli scontrini originali.',
  flagWarning: '⚠️ Alcune voci richiedono verifica CAF - evidenziate in giallo.',
};

// ============================================
// CONSENT MODAL (primo utilizzo)
// ============================================

interface ConsentModalProps {
  onAccept: () => void;
  onPrivacyClick: () => void;
}

export function ConsentModal({ onAccept, onPrivacyClick }: ConsentModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          📋 Prima di continuare
        </h2>

        <p className="text-sm text-gray-600 mb-4">
          DEDOTTO.ai analizza gli scontrini per stimare le tue
          possibili detrazioni IRPEF.
        </p>

        <ul className="space-y-2 mb-6">
          <li className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-green-500">✓</span>
            I dati vengono elaborati e cancellati immediatamente
          </li>
          <li className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-green-500">✓</span>
            Non conserviamo né trasmettiamo le tue informazioni
          </li>
          <li className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-green-500">✓</span>
            I calcoli sono indicativi - consulta sempre un CAF
          </li>
        </ul>

        <p className="text-xs text-gray-500 mb-6">
          Continuando, accetti la nostra Privacy Policy e confermi di aver
          compreso che questo strumento non sostituisce la consulenza fiscale
          professionale.
        </p>

        <div className="space-y-2">
          <button
            onClick={onAccept}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold"
          >
            Accetto e continuo
          </button>
          <button
            onClick={onPrivacyClick}
            className="w-full py-3 text-blue-600 text-sm"
          >
            Leggi Privacy Policy
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// PDF DISCLAIMER TEXT (per pdf-lib)
// ============================================

export const PDF_DISCLAIMER_TEXT = `DISCLAIMER: Documento puramente informativo e indicativo. NON costituisce consulenza fiscale e NON sostituisce CAF, commercialista o dichiarazione ufficiale. Calcoli approssimativi basati su normativa IRPEF gennaio 2026. Nessuna trasmissione dati all'Agenzia delle Entrate. Dati GDPR-compliant, cancellati dopo generazione. Nessuna responsabilità per errori o mancati benefici. Conservare documenti originali.`;

export const PDF_DISCLAIMER_SHORT = 'Documento indicativo - Non sostituisce CAF. Calcoli IRPEF 2026 approssimativi. Dati GDPR-compliant. Nessuna responsabilità per errori.';
