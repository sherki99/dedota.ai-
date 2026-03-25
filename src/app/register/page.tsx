'use client';

// ============================================
// Register Page - DEDOTTO.ai
// Redirects to /auth for Supabase authentication
// ============================================

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithOAuth } from '@/lib/auth-client';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [year, setYear] = useState('2025');
  const [income, setIncome] = useState('<30k');
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    await signInWithOAuth('google');
    // OAuth redirects automatically
  };

  const handleAppleLogin = async () => {
    setIsLoading(true);
    await signInWithOAuth('apple');
    // OAuth redirects automatically
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Store preferences in localStorage for MVP
    localStorage.setItem('dedotto_profile', JSON.stringify({
      email,
      annoFiscale: parseInt(year),
      redditoLordo: income,
      createdAt: new Date().toISOString(),
    }));

    // Redirect to auth page for magic link
    router.push(`/auth?email=${encodeURIComponent(email)}`);
  };

  const handleSkip = () => {
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[#F9FAFB]">
      <div className="w-full max-w-[480px] space-y-8 fade-in">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-[#10B981] rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#111827]">
              DEDOTTO<span className="text-[#10B981]">.ai</span>
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#111827]">Bentornato</h1>
          <p className="text-[#6B7280] text-sm px-8">
            Crea il tuo profilo in 30 secondi e scopri quanto puoi recuperare dalle tue spese.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100">

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-sm font-medium">Google</span>
            </button>
            <button
              onClick={handleAppleLogin}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              <span className="text-sm font-medium">Apple</span>
            </button>
          </div>

          <div className="relative flex items-center mb-6">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="flex-shrink mx-4 text-xs font-medium text-gray-400 uppercase tracking-widest">
              Oppure con email
            </span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase ml-1">
                Indirizzo Email
              </label>
              <div className="relative focus-green border border-gray-200 rounded-xl transition-all">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mario.rossi@esempio.it"
                  className="block w-full pl-10 pr-4 py-3.5 bg-transparent border-none focus:ring-0 text-gray-900 placeholder-gray-400 text-sm rounded-xl"
                />
              </div>
              <p className="text-[10px] text-gray-400 ml-1">
                Ti invieremo un magic link per accedere.
              </p>
            </div>

            {/* Anno Fiscale */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase ml-1">
                Anno Fiscale
              </label>
              <div className="relative focus-green border border-gray-200 rounded-xl transition-all">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="block w-full pl-10 pr-10 py-3.5 bg-transparent border-none focus:ring-0 text-gray-900 text-sm rounded-xl appearance-none cursor-pointer"
                >
                  <option value="2026">2026 (Corrente)</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Reddito Lordo */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-500 uppercase ml-1">
                Reddito Lordo Annuo
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['<30k', '30-50k', '50-80k', '>80k'].map((value) => (
                  <label key={value} className="income-option cursor-pointer group">
                    <input
                      type="radio"
                      name="income"
                      value={value}
                      checked={income === value}
                      onChange={(e) => setIncome(e.target.value)}
                      className="hidden"
                    />
                    <div className="flex items-center justify-center p-3 text-sm text-center border-2 border-gray-100 rounded-xl transition-all group-hover:border-[#10B981]/30">
                      {value === '<30k' && '< 30k'}
                      {value === '30-50k' && '30 - 50k'}
                      {value === '50-80k' && '50 - 80k'}
                      {value === '>80k' && '> 80k'}
                    </div>
                  </label>
                ))}
              </div>
              <p className="text-[10px] text-gray-400 ml-1">
                Necessario per calcolare la corretta aliquota IRPEF.
              </p>
            </div>

            {/* CTA */}
            <button
              type="submit"
              disabled={isLoading || !email}
              className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] active:scale-95 btn-shadow mt-4 disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full loading-spinner"></div>
                  Caricamento...
                </>
              ) : (
                <>
                  <span>Inizia Subito</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={handleSkip}
              className="text-sm font-medium text-gray-400 hover:text-[#10B981] transition-colors"
            >
              Salta per ora
            </button>
          </div>
        </div>

        {/* Footer GDPR */}
        <div className="text-center space-y-4 px-4">
          <p className="text-[11px] text-gray-400 leading-relaxed">
            I tuoi dati sono protetti da crittografia bancaria. Proseguendo accetti i nostri{' '}
            <Link href="/legal" className="text-gray-500 underline">Termini</Link> e l&apos;
            <Link href="/legal" className="text-gray-500 underline">Informativa Privacy</Link>.
            Non inviamo spam.
          </p>
          <div className="flex items-center justify-center gap-4 text-gray-400">
            <svg className="w-5 h-5 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-[10px] font-semibold uppercase tracking-widest">GDPR Compliance 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}
