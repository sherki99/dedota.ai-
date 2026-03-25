'use client';

// ============================================
// WOW Landing Page - DEDOTTO.ai
// Spectacular animations & effects
// ============================================

import { useEffect, useRef } from 'react';
import Link from 'next/link';

export default function LandingPage() {
  const statsRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Intersection Observer for card flip reveals
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.2 }
    );

    document.querySelectorAll('.card-flip-reveal').forEach((el) => {
      revealObserver.observe(el);
    });

    // Counter animation for stats
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const target = parseFloat(el.dataset.target || '0');
            const isFloat = el.dataset.float === 'true';
            let current = 0;
            const duration = 2000;
            const stepTime = 20;
            const steps = duration / stepTime;
            const increment = target / steps;

            const timer = setInterval(() => {
              current += increment;
              if (current >= target) {
                el.textContent = isFloat
                  ? target.toFixed(1)
                  : Math.floor(target).toLocaleString();
                clearInterval(timer);
              } else {
                el.textContent = isFloat
                  ? current.toFixed(1)
                  : Math.floor(current).toLocaleString();
              }
            }, stepTime);

            counterObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.2 }
    );

    document.querySelectorAll('.counter-value').forEach((el) => {
      counterObserver.observe(el);
    });

    return () => {
      revealObserver.disconnect();
      counterObserver.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Background Particles */}
      <div className="bg-particles">
        <div className="particle" style={{ width: 300, height: 300, left: '10%', bottom: -300, animationDelay: '0s' }} />
        <div className="particle" style={{ width: 200, height: 200, left: '80%', bottom: -200, animationDelay: '5s' }} />
        <div className="particle" style={{ width: 150, height: 150, left: '40%', bottom: -150, animationDelay: '2s' }} />
        <div className="particle" style={{ width: 400, height: 400, left: '60%', bottom: -400, animationDelay: '8s' }} />
      </div>

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between sticky top-0 z-50 bg-[#F9FAFB]/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="w-10 h-10 bg-[#10B981] rounded-xl flex items-center justify-center transform group-hover:rotate-12 transition-transform">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.83 2.18a2 2 0 00-1.66 0L2.6 6.08a1 1 0 000 1.83l8.58 3.91a2 2 0 001.66 0l8.58-3.9a1 1 0 000-1.83z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 12a1 1 0 00.58.91l8.6 3.91a2 2 0 001.65 0l8.58-3.9A1 1 0 0022 12" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 17a1 1 0 00.58.91l8.6 3.91a2 2 0 001.65 0l8.58-3.9A1 1 0 0022 17" />
            </svg>
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-[#10B981]">
            DEDOTTO<span className="text-[#1F2937]">.ai</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#how-it-works" className="font-semibold nav-link-animated hover:text-[#10B981] transition-all">Come funziona</a>
          <a href="#categories" className="font-semibold nav-link-animated hover:text-[#10B981] transition-all">Detrazioni</a>
          <Link href="/pricing" className="font-semibold nav-link-animated hover:text-[#10B981] transition-all">Prezzi</Link>
          <Link href="/chi-siamo" className="font-semibold nav-link-animated hover:text-[#10B981] transition-all">Chi Siamo</Link>
          <a href="#faq" className="font-semibold nav-link-animated hover:text-[#10B981] transition-all">FAQ</a>
          <Link href="/register" className="px-6 py-2.5 rounded-xl font-bold border-2 border-[#10B981] text-[#10B981] hover:bg-[#10B981] hover:text-white transform hover:scale-105 active:scale-95 transition-all">
            Accedi
          </Link>
        </nav>

        <button className="md:hidden text-2xl p-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>

      {/* Hero Section */}
      <section className="w-full max-w-7xl mx-auto px-6 pt-16 pb-32 flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1 space-y-10 text-center md:text-left">
          {/* Live Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#10B981]/10 rounded-full border border-[#10B981]/20 animate-bounce">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#10B981]"></span>
            </span>
            <span className="text-[#059669] text-sm font-bold uppercase tracking-wider">AI Live - Anno Fiscale 2025</span>
          </div>

          {/* Hero Title with Wave Animation */}
          <h1 className="text-6xl md:text-8xl font-black leading-[1.05] tracking-tighter letter-wave">
            <span style={{ animationDelay: '0.1s' }}>R</span>
            <span style={{ animationDelay: '0.2s' }}>e</span>
            <span style={{ animationDelay: '0.3s' }}>c</span>
            <span style={{ animationDelay: '0.4s' }}>u</span>
            <span style={{ animationDelay: '0.5s' }}>p</span>
            <span style={{ animationDelay: '0.6s' }}>e</span>
            <span style={{ animationDelay: '0.7s' }}>r</span>
            <span style={{ animationDelay: '0.8s' }}>a</span>
            <br />
            <span className="text-gray-400 font-bold text-5xl md:text-6xl tracking-normal">le Tue</span>
            <br />
            <span className="text-animate-gradient inline-block mt-2">Detrazioni</span>
          </h1>

          <div className="space-y-6">
            <p className="text-2xl md:text-3xl text-[#F97316] font-bold flex items-center justify-center md:justify-start gap-3">
              <svg className="w-8 h-8 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              400-800€ medi persi ogni anno
            </p>
            <p className="text-[#6B7280] text-xl max-w-xl leading-relaxed">
              La burocrazia italiana è complessa, noi la rendiamo invisibile. Lascia che la nostra AI faccia il lavoro sporco per te.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6">
            <Link
              href="/dashboard"
              className="cta-pulse ripple-btn group px-10 py-5 bg-[#F97316] text-white rounded-[2rem] font-black text-xl shadow-2xl shadow-orange-300 transform hover:scale-105 active:scale-95 transition-all text-center flex items-center justify-center gap-2"
            >
              Inizia Gratis Ora
              <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 16l4-4-4-4m-4 4h8" />
              </svg>
            </Link>
            <a
              href="#how-it-works"
              className="px-10 py-5 bg-white text-gray-800 border-2 border-gray-100 rounded-[2rem] font-bold text-xl hover:bg-gray-50 transform hover:-translate-y-1 transition-all text-center inline-flex items-center justify-center gap-2"
            >
              <svg className="w-6 h-6 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <polygon points="10,8 16,12 10,16" fill="currentColor" />
              </svg>
              Vedi Come
            </a>
          </div>
        </div>

        {/* Hero Image */}
        <div className="flex-1 relative w-full">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#10B981]/20 to-[#F97316]/20 rounded-[3rem] blur-3xl animate-pulse"></div>
          <div className="relative bg-white p-6 rounded-[3.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] border border-gray-100 overflow-hidden transform hover:rotate-2 transition-transform duration-700">
            <div className="absolute top-0 right-0 p-8">
              <svg className="w-12 h-12 text-[#10B981] animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7V5a2 2 0 012-2h2m10 0h2a2 2 0 012 2v2m0 10v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2m5-3s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
              </svg>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=2022&auto=format&fit=crop"
              alt="Analisi scontrini AI"
              className="w-full h-auto rounded-[2.5rem] object-cover aspect-[4/3] transform hover:scale-110 transition-transform duration-1000"
            />

            {/* Floating Card */}
            <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-3xl shadow-2xl flex items-center gap-4 border border-gray-50 transform hover:translate-y-[-10px] transition-transform">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                <svg className="w-8 h-8 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Risparmio Oggi</p>
                <p className="text-3xl font-black text-[#1F2937]">+€427,50</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="w-full bg-white py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-black text-[#1F2937] mb-6">Il Futuro del Rimborso</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">Un sistema fluido che lavora per te mentre ti godi il caffè.</p>
          </div>

          <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-16 perspective-1000">
            {/* Step 1 */}
            <div className="card-flip-reveal group" style={{ transitionDelay: '0.1s' }}>
              <div className="relative p-10 bg-gray-50 rounded-[3rem] border-2 border-transparent hover:border-[#10B981]/30 transition-all duration-500 hover:shadow-2xl hover:bg-white text-center">
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl transform group-hover:rotate-[360deg] transition-transform duration-1000">
                  <svg className="w-10 h-10 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <circle cx="12" cy="13" r="3" />
                  </svg>
                </div>
                <div className="absolute top-6 left-1/2 -translate-x-1/2 text-8xl font-black text-gray-100 -z-10 select-none">01</div>
                <h3 className="text-2xl font-black mb-4">Scatta o Carica</h3>
                <p className="text-gray-500 leading-relaxed">Scontrini cartacei o fatture PDF. Basta un clic e il caricamento è istantaneo.</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="card-flip-reveal group" style={{ transitionDelay: '0.3s' }}>
              <div className="relative p-10 bg-gray-50 rounded-[3rem] border-2 border-transparent hover:border-[#F97316]/30 transition-all duration-500 hover:shadow-2xl hover:bg-white text-center">
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl transform group-hover:scale-110 transition-transform">
                  <svg className="w-10 h-10 text-[#F97316] animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                    <rect x="8" y="8" width="8" height="8" rx="1" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v2m0 16v2M2 12h2m16 0h2M7 2v2m0 16v2M17 2v2m0 16v2" />
                  </svg>
                </div>
                <div className="absolute top-6 left-1/2 -translate-x-1/2 text-8xl font-black text-gray-100 -z-10 select-none">02</div>
                <h3 className="text-2xl font-black mb-4">Analisi AI</h3>
                <p className="text-gray-500 leading-relaxed">La nostra AI neurale cataloga ogni spesa verificando l&apos;eligibilità fiscale in tempo reale.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="card-flip-reveal group" style={{ transitionDelay: '0.5s' }}>
              <div className="relative p-10 bg-gray-50 rounded-[3rem] border-2 border-transparent hover:border-[#10B981]/30 transition-all duration-500 hover:shadow-2xl hover:bg-white text-center">
                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl transform group-hover:rotate-[-12deg] transition-transform">
                  <svg className="w-10 h-10 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="absolute top-6 left-1/2 -translate-x-1/2 text-8xl font-black text-gray-100 -z-10 select-none">03</div>
                <h3 className="text-2xl font-black mb-4">Pratica Pronta</h3>
                <p className="text-gray-500 leading-relaxed">Report PDF certificato e pronto per il 730. Nessun errore, massimo risparmio garantito.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="w-full bg-[#10B981] py-32 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_white_0%,_transparent_70%)] animate-pulse"></div>
        </div>
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-20 text-center relative z-10">
          <div className="space-y-4">
            <p className="text-7xl font-black tracking-tighter counter-value" data-target="15000">0</p>
            <p className="text-green-100 font-bold uppercase tracking-widest text-lg">Utenti Attivi</p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <span className="text-4xl font-black">€</span>
              <p className="text-7xl font-black tracking-tighter counter-value" data-target="2400000">0</p>
            </div>
            <p className="text-green-100 font-bold uppercase tracking-widest text-lg">Recuperati nel 2024</p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <p className="text-7xl font-black tracking-tighter counter-value" data-target="98.5" data-float="true">0</p>
              <span className="text-4xl font-black">%</span>
            </div>
            <p className="text-green-100 font-bold uppercase tracking-widest text-lg">Accuratezza AI</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="w-full py-32 bg-[#F9FAFB]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-20">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-black text-[#1F2937]">Ogni centesimo conta</h2>
              <p className="text-xl text-gray-500 max-w-xl">Scopri le categorie che possono farti risparmiare migliaia di euro ogni anno.</p>
            </div>
            <Link href="/dashboard" className="group text-[#10B981] font-black text-xl flex items-center gap-3 hover:gap-5 transition-all">
              Esplora tutto
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 16l4-4-4-4m-4 4h8" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {/* Medicine */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(239,68,68,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-3-3v6m-7 4h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Spese Mediche</h4>
              <p className="text-gray-400">Farmaci, visite, ticket SSN</p>
              <div className="mt-6 h-1 w-0 bg-red-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Renovation */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(59,130,246,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Ristrutturazioni</h4>
              <p className="text-gray-400">Bonus 50%, mobili, energia</p>
              <div className="mt-6 h-1 w-0 bg-blue-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Childcare */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(249,115,22,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Asilo e Figli</h4>
              <p className="text-gray-400">Rette, sport figli 5-18</p>
              <div className="mt-6 h-1 w-0 bg-orange-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Mutuo */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(16,185,129,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Mutuo Casa</h4>
              <p className="text-gray-400">Interessi passivi prima casa</p>
              <div className="mt-6 h-1 w-0 bg-green-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Affitto */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(168,85,247,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Affitto</h4>
              <p className="text-gray-400">Canone abitazione principale</p>
              <div className="mt-6 h-1 w-0 bg-purple-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Previdenza */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(20,184,166,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Previdenza</h4>
              <p className="text-gray-400">Fondi pensione complementare</p>
              <div className="mt-6 h-1 w-0 bg-teal-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Donazioni */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(236,72,153,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Donazioni</h4>
              <p className="text-gray-400">ONLUS, ONG, beneficenza</p>
              <div className="mt-6 h-1 w-0 bg-pink-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Assicurazione */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(251,191,36,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Assicurazione</h4>
              <p className="text-gray-400">Polizza vita e infortuni</p>
              <div className="mt-6 h-1 w-0 bg-amber-500 group-hover:w-full transition-all duration-500"></div>
            </div>

            {/* Trasporti */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 hover:shadow-[0_20px_60px_-15px_rgba(99,102,241,0.2)] hover:-translate-y-3 transition-all group overflow-hidden">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-8 rotate-slow group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </div>
              <h4 className="font-black text-2xl mb-2">Trasporti</h4>
              <p className="text-gray-400">Abbonamenti mezzi pubblici</p>
              <div className="mt-6 h-1 w-0 bg-indigo-500 group-hover:w-full transition-all duration-500"></div>
            </div>
          </div>

          {/* More categories hint */}
          <div className="mt-12 text-center">
            <p className="text-gray-500 text-lg">
              E ancora: <span className="font-semibold text-[#1F2937]">Veterinario, Spese Funebri, Badante/Colf, Istruzione</span> e altre 8 categorie.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="w-full py-32 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black mb-6">Domande Frequenti</h2>
            <p className="text-xl text-gray-500">Chiarezza, sicurezza e trasparenza al primo posto.</p>
          </div>

          <div className="space-y-6">
            <details className="group bg-gray-50 p-8 rounded-[2rem] cursor-pointer hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100">
              <summary className="flex items-center justify-between font-black text-xl list-none">
                <span>È sicuro caricare i miei dati sensibili?</span>
                <svg className="w-6 h-6 text-[#10B981] chevron transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="mt-6 text-gray-600 leading-relaxed text-lg">
                Assolutamente sì. Utilizziamo crittografia AES-256 a livello militare. I tuoi documenti vengono analizzati dall&apos;AI in un ambiente isolato e i dati vengono eliminati dopo la generazione del report se lo desideri.
              </div>
            </details>

            <details className="group bg-gray-50 p-8 rounded-[2rem] cursor-pointer hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100">
              <summary className="flex items-center justify-between font-black text-xl list-none">
                <span>Cosa succede se l&apos;AI sbaglia categoria?</span>
                <svg className="w-6 h-6 text-[#10B981] chevron transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="mt-6 text-gray-600 leading-relaxed text-lg">
                Puoi sempre revisionare e modificare manualmente ogni spesa prima della chiusura della pratica. L&apos;AI apprende dalle tue correzioni per diventare sempre più precisa.
              </div>
            </details>

            <details className="group bg-gray-50 p-8 rounded-[2rem] cursor-pointer hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100">
              <summary className="flex items-center justify-between font-black text-xl list-none">
                <span>Posso scaricare il report in formato 730?</span>
                <svg className="w-6 h-6 text-[#10B981] chevron transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="mt-6 text-gray-600 leading-relaxed text-lg">
                Sì, generiamo un fascicolo ordinato e riepilogativo con i codici spesa pronti per la compilazione del quadro E del modello 730 o Redditi PF.
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full max-w-6xl mx-auto px-6 mb-32">
        <div className="relative bg-[#1F2937] rounded-[4rem] p-12 md:p-24 text-center overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#F97316] rounded-full blur-[100px] opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#10B981] rounded-full blur-[100px] opacity-20 animate-pulse"></div>

          <div className="relative z-10 space-y-10">
            <h2 className="text-4xl md:text-7xl font-black text-white leading-tight">
              Smetti di regalare<br />i tuoi soldi.
            </h2>
            <p className="text-2xl text-gray-400 max-w-2xl mx-auto">
              Unisciti a oltre 15.000 italiani che hanno già recuperato la propria quota di tasse.
            </p>
            <div className="flex justify-center">
              <Link
                href="/dashboard"
                className="cta-pulse px-16 py-6 bg-[#F97316] text-white rounded-[2.5rem] font-black text-2xl shadow-2xl shadow-orange-500/50 transform hover:scale-110 active:scale-95 transition-all inline-flex items-center gap-4"
              >
                Inizia Ora Gratis
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-white border-t border-gray-100 py-20 text-gray-600">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-20">
          <div className="col-span-1 md:col-span-2 space-y-8">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#10B981] rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.83 2.18a2 2 0 00-1.66 0L2.6 6.08a1 1 0 000 1.83l8.58 3.91a2 2 0 001.66 0l8.58-3.9a1 1 0 000-1.83z" />
                </svg>
              </div>
              <span className="text-3xl font-extrabold tracking-tight text-[#1F2937]">
                DEDOTTO<span className="text-[#10B981]">.ai</span>
              </span>
            </div>
            <p className="max-w-md text-xl leading-relaxed">
              La missione di DEDOTTO.ai è rendere la fiscalità italiana democratica, automatizzata e senza stress per tutti.
            </p>
          </div>

          <div>
            <h5 className="text-[#1F2937] font-black mb-8 uppercase tracking-widest">Risorse</h5>
            <ul className="space-y-4 text-lg">
              <li><Link href="/dashboard" className="hover:text-[#10B981] transition-colors">Dashboard</Link></li>
              <li><Link href="/chi-siamo" className="hover:text-[#10B981] transition-colors">Chi Siamo</Link></li>
              <li><Link href="/pricing" className="hover:text-[#10B981] transition-colors">Piani & Prezzi</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-[#1F2937] font-black mb-8 uppercase tracking-widest">Legal</h5>
            <ul className="space-y-4 text-lg">
              <li><Link href="/legal" className="hover:text-[#10B981] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/legal" className="hover:text-[#10B981] transition-colors">Termini Servizio</Link></li>
              <li><Link href="/legal" className="hover:text-[#10B981] transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 mt-20 pt-10 border-t border-gray-100 text-center text-sm font-medium opacity-50">
          <p>© 2025 DEDOTTO AI S.r.l. - Made with love in Milano - P.IVA 0123456789</p>
        </div>
      </footer>
    </div>
  );
}
