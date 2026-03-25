'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Zap,
  Rocket,
  Building2,
  CheckCircle,
  ShieldCheck,
  Clock,
  Lock,
  ChevronDown,
} from 'lucide-react';

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    cardsRef.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  const faqs = [
    {
      question: 'Cosa succede se il mio scontrino è illeggibile?',
      answer:
        'La nostra AI ti avviserà immediatamente in tempo reale. Potrai scattare una nuova foto istantaneamente senza costi aggiuntivi o perdita di pratiche.',
    },
    {
      question: 'Il PDF è davvero pronto per la dichiarazione?',
      answer:
        "Sì, il documento generato rispetta i formati ministeriali richiesti dall'Agenzia delle Entrate. È sufficiente inviarlo al tuo CAF o caricarlo sul portale precompilato.",
    },
    {
      question: 'Quali anni fiscali posso recuperare?',
      answer:
        "Puoi analizzare e scaricare pratiche per gli ultimi 5 anni fiscali, permettendoti di recuperare crediti d'imposta che pensavi fossero ormai perduti.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center bg-[#F9FAFB]">
      {/* Header Navigation */}
      <header className="glass-nav fixed top-0 w-full z-50 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4 md:px-8">
          <Link
            href="/"
            className="p-2 hover:bg-gray-100 rounded-full transition-all hover:scale-110 active:scale-90"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </Link>
          <h1 className="text-lg font-bold">Piani</h1>
        </div>
        <div className="flex items-center gap-2 md:px-8">
          <span className="font-black text-xl tracking-tighter">
            DEDOTTO<span className="text-[#F97316]">.ai</span>
          </span>
        </div>
      </header>

      <main className="w-full max-w-6xl px-6 pt-28 pb-24">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <span className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-wider uppercase text-[#10B981] bg-[#10B981]/10 rounded-full animate-pop-in">
            Prezzi Trasparenti
          </span>
          <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
            <span className="word-wave inline-block" style={{ animationDelay: '0.1s' }}>
              Trasparenza
            </span>{' '}
            <span className="word-wave inline-block" style={{ animationDelay: '0.2s' }}>
              nei
            </span>{' '}
            <span className="word-wave inline-block" style={{ animationDelay: '0.3s' }}>
              Prezzi
            </span>
          </h2>
          <p className="text-gray-500 text-lg md:text-xl max-w-2xl mx-auto fade-in-up">
            Nessun costo nascosto, nessun abbonamento forzato. Paghi solo per quello che recuperi
            con la potenza dell&apos;IA.
          </p>
        </section>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24 items-center">
          {/* FREE Tier */}
          <div
            ref={(el) => { cardsRef.current[0] = el; }}
            className="animate-flip-in bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm hover:-translate-y-2 transition-all duration-300 flex flex-col h-full"
            style={{ animationDelay: '0.1s' }}
          >
            <div className="mb-8">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="w-7 h-7 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Analizza Gratis</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                Per chi vuole testare la potenza della nostra AI senza impegni.
              </p>
              <div className="flex items-baseline">
                <span className="text-4xl font-extrabold">€0</span>
                <span className="text-gray-400 ml-1">/mese</span>
              </div>
            </div>

            <ul className="space-y-4 mb-10 flex-grow">
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-600">Analizza i primi 3 scontrini</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-600">Preview immediata dei risultati</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-600">Check validità fiscale</span>
              </li>
            </ul>

            <Link
              href="/dashboard"
              className="w-full py-4 px-6 rounded-2xl border-2 border-gray-100 text-gray-700 font-bold text-center hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-[0.98] block"
            >
              Inizia Ora
            </Link>
          </div>

          {/* PRO Tier (Featured WOW) */}
          <div
            ref={(el) => { cardsRef.current[1] = el; }}
            className="animate-flip-in animate-glow-pro bg-white rounded-[2.5rem] p-10 border-2 border-[#F97316] shadow-2xl scale-100 md:scale-105 relative flex flex-col h-full group"
            style={{ animationDelay: '0.3s' }}
          >
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-[#F97316] text-white text-[11px] font-black uppercase tracking-[0.2em] px-6 py-2 rounded-full animate-badge-bounce shadow-lg shadow-orange-300">
              Consigliato
            </div>

            <div className="mb-8">
              <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mb-6">
                <Rocket className="w-8 h-8 text-[#F97316]" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Per Professionisti</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 font-medium">
                La soluzione ideale per chi vuole massimizzare il risparmio ogni anno.
              </p>
              <div className="flex items-baseline">
                <span className="text-5xl font-black text-gray-900">€19</span>
                <span className="text-gray-400 ml-2 font-bold">/pratica</span>
              </div>
            </div>

            <ul className="space-y-5 mb-10 flex-grow">
              <li className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-[#F97316] mt-0.5 flex-shrink-0" />
                <span className="text-base font-bold text-gray-800">Analisi illimitata scontrini</span>
              </li>
              <li className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-[#F97316] mt-0.5 flex-shrink-0" />
                <span className="text-base font-bold text-gray-800">PDF pronto in 5 secondi</span>
              </li>
              <li className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-[#F97316] mt-0.5 flex-shrink-0" />
                <span className="text-base font-bold text-gray-800">Supporto CAF partner</span>
              </li>
              <li className="flex items-start gap-4">
                <CheckCircle className="w-6 h-6 text-[#F97316] mt-0.5 flex-shrink-0" />
                <span className="text-base font-bold text-gray-800">Archivio storico 5 anni</span>
              </li>
            </ul>

            <Link
              href="/payment"
              className="w-full py-5 px-6 rounded-2xl bg-[#F97316] text-white font-black text-lg text-center hover:bg-[#EA580C] transition-all shadow-xl shadow-orange-200 hover:scale-[1.05] active:scale-[0.95] ring-4 ring-orange-100 ring-offset-2 block"
            >
              Sblocca Tutto
            </Link>
          </div>

          {/* BUSINESS Tier */}
          <div
            ref={(el) => { cardsRef.current[2] = el; }}
            className="animate-flip-in bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm hover:-translate-y-2 transition-all duration-300 flex flex-col h-full"
            style={{ animationDelay: '0.5s' }}
          >
            <div className="mb-8">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mb-6">
                <Building2 className="w-7 h-7 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Per CAF & Aziende</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                Soluzioni enterprise per gestire migliaia di pratiche in scala con API dedicate.
              </p>
              <div className="flex items-baseline">
                <span className="text-3xl font-extrabold">Su Misura</span>
              </div>
            </div>

            <ul className="space-y-4 mb-10 flex-grow">
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-600">Accesso API dedicato</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-600">Multi-utente & Permessi</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-600">Reporting avanzato</span>
              </li>
            </ul>

            <a
              href="mailto:business@dedotto.ai"
              className="w-full py-4 px-6 rounded-2xl border-2 border-gray-100 text-gray-700 font-bold text-center hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-[0.98] block"
            >
              Contattaci
            </a>
          </div>
        </div>

        {/* Trust & Guarantee (WOW Section) */}
        <section className="bg-white rounded-[3rem] p-10 md:p-16 mb-24 border border-gray-100 shadow-2xl relative overflow-hidden fade-in-up">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#10B981]/5 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="relative flex flex-col md:flex-row items-center gap-12">
            <div className="w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-[#10B981] to-[#059669] rounded-full flex items-center justify-center shadow-2xl animate-pop-in">
              <ShieldCheck className="w-16 h-16 text-white animate-rotate-shield" />
            </div>
            <div className="text-center md:text-left flex-1">
              <h3 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">
                Soddisfatti o Rimborsati al 100%
              </h3>
              <p className="text-gray-600 text-lg mb-8 max-w-2xl">
                La nostra promessa è semplice: se non recuperi almeno il triplo del costo della
                pratica, ti rimborsiamo l&apos;intero importo. Senza domande, senza intoppi.
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-6">
                <div className="flex items-center gap-3 text-base font-bold text-gray-800">
                  <Clock className="w-6 h-6 text-[#10B981]" />
                  Rimborso in 48h
                </div>
                <div className="flex items-center gap-3 text-base font-bold text-gray-800">
                  <Lock className="w-6 h-6 text-[#10B981]" />
                  Sicurezza Militare
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-4xl mx-auto mb-20">
          <h4 className="text-3xl font-black text-center mb-12 animate-pop-in">
            Tutto quello che devi sapere
          </h4>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className={`accordion-item bg-white border border-gray-100 rounded-3xl overflow-hidden transition-all duration-300 hover:border-orange-200 ${
                  openFaq === index ? 'active' : ''
                }`}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-8 py-6 flex items-center justify-between text-left group hover:bg-orange-50 transition-colors"
                >
                  <span className="font-bold text-lg text-gray-800">{faq.question}</span>
                  <ChevronDown
                    className={`w-6 h-6 transition-transform duration-300 group-hover:text-[#F97316] accordion-chevron ${
                      openFaq === index ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div className="accordion-content px-8">
                  <p className="text-gray-500 leading-relaxed pb-6">{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl px-6 pb-16">
        <div className="pt-12 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div className="space-y-2">
            <p className="font-black text-xl tracking-tighter">
              DEDOTTO<span className="text-[#F97316]">.ai</span>
            </p>
            <p className="text-sm text-gray-400">
              © 2025 DEDOTTO.ai - Tecnologia AI per il risparmio fiscale.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            <a
              href="mailto:support@dedotto.ai"
              className="text-sm text-gray-500 hover:text-[#F97316] font-bold transition-colors link-underline"
            >
              Assistenza 24/7
            </a>
            <Link
              href="/legal"
              className="text-sm text-gray-500 hover:text-[#F97316] font-bold transition-colors link-underline"
            >
              Privacy & GDPR
            </Link>
            <Link
              href="/legal"
              className="text-sm text-gray-500 hover:text-[#F97316] font-bold transition-colors link-underline"
            >
              Termini d&apos;uso
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
