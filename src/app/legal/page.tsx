'use client';

// ============================================
// Legal Page - DEDOTTO.ai
// ============================================

import Link from 'next/link';

export default function LegalPage() {
  return (
    <div className="min-h-screen flex flex-col max-w-[480px] mx-auto bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <div className="flex items-center space-x-1">
          <span className="text-xl font-extrabold tracking-tight text-[#10B981]">
            DEDOTTO<span className="text-[#F97316]">.ai</span>
          </span>
        </div>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 p-5 space-y-6">
        {/* Title */}
        <div className="pt-2">
          <h1 className="text-2xl font-bold text-gray-900">Note Legali & Privacy</h1>
          <p className="text-sm text-gray-500 mt-1">Ultimo aggiornamento: 24 Maggio 2025</p>
        </div>

        {/* Tax Disclaimer */}
        <section className="bg-[#FFFBEB] border-l-4 border-[#F59E0B] p-4 rounded-r-xl shadow-sm">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-[#F59E0B] mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 className="text-sm font-bold text-[#92400E] uppercase tracking-wider mb-1">
                Disclaimer Fiscale
              </h3>
              <p className="text-sm text-[#92400E] leading-relaxed">
                DEDOTTO.ai è uno strumento informativo automatizzato.{' '}
                <strong>Non sostituisce la consulenza di un CAF</strong>, commercialista o agenzia fiscale.
                Verifica sempre i dati finali con un professionista prima dell&apos;invio ufficiale.
              </p>
            </div>
          </div>
        </section>

        {/* Accordion Sections */}
        <div className="space-y-4">
          {/* Privacy Policy */}
          <details className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <summary className="flex items-center justify-between p-5 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-[#10B981]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <span className="font-semibold text-gray-800">Privacy Policy</span>
              </div>
              <svg className="chevron w-5 h-5 text-gray-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-5 pb-6 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-4 space-y-4">
              <p>Ai sensi del Regolamento UE 2016/679 (GDPR), DEDOTTO.ai si impegna a proteggere la tua privacy.</p>
              <div>
                <h4 className="font-bold text-gray-800 mb-1">Dati Raccolti</h4>
                <p>Raccogliamo solo i dati necessari all&apos;analisi degli scontrini (email, dati di acquisto). Le foto vengono elaborate e cancellate dai server dopo l&apos;elaborazione.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 mb-1">Luogo di Conservazione</h4>
                <p>Tutti i dati sono ospitati su server sicuri situati all&apos;interno dell&apos;Unione Europea.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 mb-1">I Tuoi Diritti</h4>
                <p>Puoi richiedere la cancellazione totale dei tuoi dati in qualsiasi momento scrivendo a dpo@dedotto.ai.</p>
              </div>
            </div>
          </details>

          {/* Terms of Service */}
          <details className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <summary className="flex items-center justify-between p-5 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="font-semibold text-gray-800">Termini di Servizio</span>
              </div>
              <svg className="chevron w-5 h-5 text-gray-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-5 pb-6 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-4 space-y-3">
              <p>L&apos;uso di DEDOTTO.ai implica l&apos;accettazione dei seguenti termini:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>L&apos;accuratezza dell&apos;AI nel riconoscimento testi è stimata al 98.5%. L&apos;utente è responsabile della verifica finale dei dati estratti.</li>
                <li>Il servizio è destinato a persone fisiche per uso personale.</li>
                <li>DEDOTTO.ai non si assume responsabilità per sanzioni derivanti da dichiarazioni errate all&apos;Agenzia delle Entrate.</li>
              </ul>
            </div>
          </details>

          {/* Security */}
          <details className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <summary className="flex items-center justify-between p-5 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-[#F97316]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span className="font-semibold text-gray-800">Sicurezza Dati</span>
              </div>
              <svg className="chevron w-5 h-5 text-gray-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-5 pb-6 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-4 space-y-3">
              <p>La sicurezza dei tuoi dati è la nostra priorità assoluta.</p>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
                <div>
                  <p className="font-bold text-gray-800">Criptazione AES-256</p>
                  <p className="text-xs">Standard militare per tutti i file archiviati.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <div>
                  <p className="font-bold text-gray-800">Protocollo TLS 1.3</p>
                  <p className="text-xs">Transiti sicuri e protetti contro intercettazioni.</p>
                </div>
              </div>
            </div>
          </details>

          {/* Contact */}
          <details className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <summary className="flex items-center justify-between p-5 cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <span className="font-semibold text-gray-800">Contatti & Supporto</span>
              </div>
              <svg className="chevron w-5 h-5 text-gray-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-5 pb-6 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-4">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <div>
                    <p className="font-bold text-gray-800">Email Supporto</p>
                    <p>ciao@dedotto.ai</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <div>
                    <p className="font-bold text-gray-800">Sede Legale</p>
                    <p>Via della Conciliazione, 25<br />20121 Milano (MI), Italia</p>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-8 bg-white border-t border-gray-100 text-center">
        <p className="text-gray-400 text-sm mb-4">© 2025 DEDOTTO.ai - Tutti i diritti riservati.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#10B981] font-semibold"
        >
          Torna alla Home
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </footer>
    </div>
  );
}
