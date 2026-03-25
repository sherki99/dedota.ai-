'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  TrendingUp,
  Quote,
  ShieldCheck,
  Zap,
  HeartHandshake,
  Rocket,
  BrainCircuit,
  LayoutTemplate,
  Trophy,
  Award,
  Linkedin,
  Twitter,
} from 'lucide-react';

export default function ChiSiamoPage() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const timelineItemsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px',
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    }, observerOptions);

    // Observe value cards
    cardsRef.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    // Observe timeline items
    timelineItemsRef.current.forEach((item) => {
      if (item) observer.observe(item);
    });

    // Observe timeline line
    if (timelineRef.current) {
      observer.observe(timelineRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const values = [
    {
      icon: ShieldCheck,
      iconColor: 'text-[#10B981]',
      bgColor: 'bg-green-50',
      title: 'Trasparenza Totale',
      description:
        'Spieghiamo ogni singola detrazione. Crediamo che la fiducia nasca dalla chiarezza assoluta dei dati.',
    },
    {
      icon: Zap,
      iconColor: 'text-[#F97316]',
      bgColor: 'bg-orange-50',
      title: 'Semplicita Radicale',
      description:
        'Dalla foto al PDF pronto in meno di 2 minuti. Abbiamo eliminato la burocrazia per darti solo il risultato.',
    },
    {
      icon: HeartHandshake,
      iconColor: 'text-blue-500',
      bgColor: 'bg-blue-50',
      title: 'Solidita Normativa',
      description:
        'Modelli AI aggiornati quotidianamente sulle circolari AdE per garantirti il massimo recupero fiscale legale.',
    },
  ];

  const team = [
    {
      name: 'Marco Rossi',
      role: 'Founder & CEO',
      roleColor: 'text-[#F97316]',
      description: '10+ anni in fintech. Appassionato di automazione.',
      image:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&h=200&auto=format&fit=crop',
      icon: Rocket,
      badgeColor: 'bg-[#F97316]',
      ringColor: 'ring-orange-50',
    },
    {
      name: 'Sofia Bianchi',
      role: 'Head of AI',
      roleColor: 'text-[#10B981]',
      description: 'Ph.D. in Machine Learning. Trasforma codici in risparmio.',
      image:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&h=200&auto=format&fit=crop',
      icon: BrainCircuit,
      badgeColor: 'bg-[#10B981]',
      ringColor: 'ring-green-50',
    },
    {
      name: 'Luca Verdi',
      role: 'Product Design',
      roleColor: 'text-blue-500',
      description: 'Ossessionato dalla UX. Rende le tasse finalmente umane.',
      image:
        'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&h=200&auto=format&fit=crop',
      icon: LayoutTemplate,
      badgeColor: 'bg-blue-500',
      ringColor: 'ring-blue-50',
    },
  ];

  const timeline = [
    {
      date: 'MAGGIO 2024',
      dateColor: 'text-green-600',
      dateBg: 'bg-green-50',
      dotColor: 'bg-[#10B981]',
      ringColor: 'ring-green-100',
      title: 'Nascita di DEDOTTO.ai',
      description:
        'Un team di sognatori a Milano decide di combattere la burocrazia con il codice.',
    },
    {
      date: 'DICEMBRE 2024',
      dateColor: 'text-orange-600',
      dateBg: 'bg-orange-50',
      dotColor: 'bg-[#F97316]',
      ringColor: 'ring-orange-100',
      title: '1.000+ Famiglie Aiutate',
      description:
        'Recuperati oltre €500.000 in detrazioni dimenticate. Primo grande traguardo.',
    },
    {
      date: 'FUTURO 2025',
      dateColor: 'text-gray-400',
      dateBg: 'bg-gray-100',
      dotColor: 'bg-gray-300',
      ringColor: 'ring-gray-100',
      title: 'Espansione Nazionale',
      description:
        "Nuovi moduli per Partita IVA e professionisti. L'AI fiscale non si ferma.",
    },
  ];

  return (
    <div className="min-h-screen max-w-[480px] mx-auto bg-[#F9FAFB] shadow-2xl relative overflow-x-hidden">
      {/* Header */}
      <header className="glass-nav sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-gray-100 shadow-sm text-gray-600 hover:text-orange-500 transition-all hover:scale-110 active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#10B981] rounded-lg flex items-center justify-center rotate-3 animate-bounce-in">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-gray-900">
            DEDOTTO<span className="text-[#10B981]">.ai</span>
          </span>
        </div>
        <div className="w-10" />
      </header>

      {/* Hero Section */}
      <section className="hero-gradient px-6 pt-12 pb-12 text-center overflow-hidden">
        <div className="mb-6 flex justify-center gap-1">
          {['La', 'Nostra', 'Missione'].map((word, i) => (
            <span
              key={word}
              className="word-wave text-orange-600 font-bold text-xs uppercase tracking-widest px-1"
              style={{ animationDelay: `${0.1 * (i + 1)}s` }}
            >
              {word}
            </span>
          ))}
        </div>
        <h1 className="text-5xl font-extrabold text-gray-900 mb-8 leading-tight animate-elastic-scale italic">
          Chi Siamo
        </h1>
        <div className="relative animate-slide-left">
          <Quote className="absolute -top-4 -left-2 w-8 h-8 text-green-100 -z-10 rotate-180" />
          <p className="text-xl text-gray-700 leading-relaxed font-semibold">
            &quot;Semplificare la vita fiscale di milioni di italiani usando{' '}
            <span className="text-[#10B981]">l&apos;intelligenza artificiale</span>.
            Nessuno dovrebbe perdere soldi per ignoranza.&quot;
          </p>
        </div>
      </section>

      {/* Values Section */}
      <section className="px-6 py-10 bg-white/50 perspective-1000">
        <h2 className="text-2xl font-black mb-8 text-gray-900 flex items-center gap-3">
          <span className="w-8 h-1 bg-[#10B981] rounded-full" />
          I Nostri Valori
        </h2>
        <div className="grid grid-cols-1 gap-6">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                ref={(el) => { cardsRef.current[index] = el; }}
                className={`animate-flip-3d delay-${index + 1} p-6 bg-white rounded-3xl shadow-sm border border-gray-100 group`}
              >
                <div
                  className={`w-14 h-14 ${value.bgColor} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-500`}
                >
                  <Icon className={`w-7 h-7 ${value.iconColor} animate-bounce-in`} />
                </div>
                <h3 className="font-bold text-xl text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-500 leading-relaxed">{value.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Team Section */}
      <section className="px-6 py-12 bg-white">
        <h2 className="text-2xl font-black mb-10 text-gray-900 flex items-center gap-3">
          <span className="w-8 h-1 bg-[#10B981] rounded-full" />
          Il Team Power
        </h2>
        <div className="space-y-10">
          {team.map((member) => {
            const Icon = member.icon;
            return (
              <div
                key={member.name}
                className="team-card flex items-center gap-5 transition-transform hover:-translate-y-1"
              >
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.image}
                    alt={member.name}
                    className={`avatar w-20 h-20 rounded-full object-cover grayscale ring-4 ${member.ringColor}`}
                  />
                  <div
                    className={`absolute -bottom-1 -right-1 w-6 h-6 ${member.badgeColor} rounded-full border-2 border-white flex items-center justify-center`}
                  >
                    <Icon className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div className="info-text opacity-90">
                  <h4 className="font-bold text-lg text-gray-900">{member.name}</h4>
                  <p
                    className={`text-xs ${member.roleColor} font-bold uppercase tracking-wider mb-1`}
                  >
                    {member.role}
                  </p>
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {member.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Timeline Section */}
      <section className="px-6 py-16 bg-[#F9FAFB] relative overflow-hidden">
        <h2 className="text-2xl font-black mb-12 text-gray-900 flex items-center gap-3">
          <span className="w-8 h-1 bg-[#F97316] rounded-full" />
          Il Nostro Percorso
        </h2>
        <div className="relative ml-4">
          {/* Background Line */}
          <div className="absolute left-0 top-0 w-1 bg-gray-200 h-full rounded-full" />
          {/* Animated Line */}
          <div
            ref={timelineRef}
            className="absolute left-0 top-0 w-1 bg-gradient-to-b from-[#10B981] to-[#F97316] rounded-full timeline-line-animated"
          />

          <div className="space-y-16">
            {timeline.map((item, index) => (
              <div
                key={item.title}
                ref={(el) => { timelineItemsRef.current[index] = el; }}
                className={`relative pl-10 animate-slide-right delay-${index * 2 + 1}`}
              >
                <div
                  className={`absolute left-[-6px] top-1.5 w-4 h-4 rounded-full ${item.dotColor} ring-4 ${item.ringColor} animate-bounce-in`}
                />
                <span
                  className={`text-xs font-black ${item.dateColor} ${item.dateBg} px-2 py-0.5 rounded`}
                >
                  {item.date}
                </span>
                <h5 className="font-bold text-xl text-gray-900 mt-2">{item.title}</h5>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Awards/Press Section */}
      <section className="px-6 py-12 bg-white border-t border-gray-100">
        <p className="text-center text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-10">
          Riconoscimenti & Press
        </p>
        <div className="flex flex-wrap justify-center items-center gap-10">
          <div className="award-logo flex flex-col items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center text-3xl">
              <span className="font-black text-gray-600">T</span>
            </div>
            <span className="font-black text-[10px]">TechHub</span>
          </div>
          <div className="award-logo flex flex-col items-center gap-2">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <span className="font-bold text-[10px]">Best AI 2024</span>
          </div>
          <div className="award-logo flex flex-col items-center gap-2">
            <Award className="w-8 h-8 text-orange-500" />
            <span className="font-bold text-[10px]">Fintech Prize</span>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="px-6 py-12 bg-gray-900 text-white rounded-t-[40px] relative overflow-hidden">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-900 to-[#10B981]/10 opacity-50" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8 animate-slide-left">
            <div className="w-10 h-10 bg-[#10B981] rounded-xl flex items-center justify-center rotate-3">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight">
              DEDOTTO<span className="text-[#10B981]">.ai</span>
            </span>
          </div>

          <p className="text-gray-400 text-base mb-10 leading-relaxed font-medium">
            Ogni anno gli italiani lasciano al fisco miliardi di euro non dovuti.
            Siamo qui per ridarveli.
          </p>

          <div className="grid grid-cols-2 gap-10 mb-12">
            <div>
              <h6 className="font-black text-xs uppercase tracking-widest text-gray-500 mb-5">
                Contatti
              </h6>
              <ul className="space-y-4 text-sm font-semibold">
                <li>
                  <a
                    href="mailto:ciao@dedotto.ai"
                    className="text-gray-300 hover:text-[#10B981] transition-colors"
                  >
                    ciao@dedotto.ai
                  </a>
                </li>
                <li className="text-gray-400">Milano, Italia</li>
              </ul>
            </div>
            <div>
              <h6 className="font-black text-xs uppercase tracking-widest text-gray-500 mb-5">
                Social
              </h6>
              <div className="flex gap-4">
                <a
                  href="#"
                  className="social-icon w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-blue-600"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="social-icon w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-blue-400"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-gray-800 text-center">
            <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
              © 2024 DEDOTTO.ai — Building the future of tax recovery
            </p>
          </div>
        </div>
      </footer>

      {/* Bottom Safe Area */}
      <div className="h-8 bg-gray-900" />
    </div>
  );
}
