// ============================================
// Disclaimers - DEDOTTO.ai
// All legal texts for UI integration
// ============================================

export const DISCLAIMERS = {
  // HOME PAGE
  home: {
    hero: `Stima le detrazioni IRPEF che potresti aver dimenticato.
Strumento gratuito e indicativo - non sostituisce il CAF.`,

    footer: `DEDOTTO.ai è uno strumento informativo gratuito che fornisce stime
indicative sulle possibili detrazioni IRPEF 2026. I calcoli sono basati
sulla normativa fiscale aggiornata a gennaio 2026 e sono soggetti a
variazioni. Questo servizio NON costituisce consulenza fiscale e NON
sostituisce CAF, commercialista o professionisti abilitati. I dati vengono
elaborati temporaneamente secondo il GDPR e cancellati dopo l'uso.`,
  },

  // UPLOAD PAGE
  upload: {
    privacyBanner: `📸 I tuoi dati sono al sicuro

L'immagine viene analizzata e cancellata immediatamente.
Non conserviamo né trasmettiamo le tue informazioni.`,

    analyzeConsent: `Cliccando "Analizza" accetti che l'immagine venga elaborata
per estrarre i dati dello scontrino. I dati vengono cancellati
subito dopo l'elaborazione.`,

    footer: `⚠️ Ricorda: questo è uno strumento indicativo. Verifica sempre
con il tuo CAF o commercialista prima della dichiarazione.`,
  },

  // RESULTS PAGE
  results: {
    header: `📊 Stima Detrazioni Trovate

Questi sono calcoli indicativi basati sulla normativa IRPEF 2026.
Per la dichiarazione ufficiale, consulta sempre un professionista.`,

    flagVerifica: `⚠️ Questa detrazione richiede verifica manuale con CAF`,

    sottoTotale: `💡 Il totale recuperabile è una stima. L'importo effettivo dipende
dalla tua situazione fiscale complessiva (reddito, altre detrazioni,
capienza IRPEF). Consulta un professionista per il calcolo esatto.`,

    preDownload: `Il documento che stai per scaricare è puramente informativo.
Portalo al CAF insieme agli scontrini originali per l'inserimento
nella dichiarazione dei redditi.`,
  },

  // PDF
  pdf: {
    header: `PRATICA PRONTA - DEDOTTO.ai
Stima Detrazioni IRPEF 2026
Documento informativo - Non sostituisce consulenza fiscale`,

    footer: `DISCLAIMER: Documento puramente informativo e indicativo. NON costituisce
consulenza fiscale e NON sostituisce CAF, commercialista o dichiarazione
ufficiale. Calcoli approssimativi basati su normativa IRPEF gennaio 2026.
Nessuna trasmissione dati all'Agenzia delle Entrate. Dati GDPR-compliant,
cancellati dopo generazione. Nessuna responsabilità per errori o mancati
benefici. Conservare documenti originali per verifica CAF.`,

    istruzioni: `COSA FARE CON QUESTO DOCUMENTO

1. Conserva gli scontrini e le fatture ORIGINALI
2. Porta questo documento al tuo CAF o commercialista
3. Il professionista verificherà i calcoli e li inserirà nel 730
4. Solo il CAF può trasmettere la dichiarazione all'Agenzia delle Entrate

ATTENZIONE: Questo documento è solo una guida. I calcoli definitivi
e l'inserimento nella dichiarazione devono essere fatti da un
professionista abilitato.`,
  },

  // ERROR MESSAGES
  errors: {
    ocrFailed: `😕 Non siamo riusciti a leggere lo scontrino

L'immagine potrebbe essere sfocata o poco illuminata.
Prova a scattare una nuova foto con luce migliore,
oppure inserisci manualmente i dati.

I calcoli sono sempre indicativi - consulta il CAF
per la dichiarazione ufficiale.`,

    noDetrazioni: `🔍 Nessuna detrazione riconosciuta

Lo scontrino potrebbe non contenere spese detraibili,
oppure l'importo è sotto la franchigia prevista.

Ricorda che le spese sanitarie hanno una franchigia
di 129,11€ annui. Accumula più scontrini!

Per dubbi, consulta il tuo CAF.`,

    offline: `📴 Sei offline

DEDOTTO.ai ha bisogno di internet per analizzare
gli scontrini.

Tranquillo: non salviamo mai i tuoi dati. L'analisi
avviene in tempo reale e tutto viene cancellato
subito dopo.

Riprova quando sei connesso.`,

    generic: `⚠️ Qualcosa è andato storto

Stiamo lavorando per risolvere il problema.
Riprova tra qualche minuto.

Nel frattempo, ricorda che puoi sempre consultare
un CAF per le tue detrazioni fiscali.`,

    imageTooLarge: `📷 Immagine troppo grande

Il file supera i 5MB. Prova a:
• Scattare la foto direttamente dall'app
• Ridurre la risoluzione dell'immagine

I tuoi dati restano sempre al sicuro - non
conserviamo nulla sui nostri server.`,
  },

  // TOASTS
  toasts: {
    uploadStarted: `⏳ Analisi in corso... I dati verranno cancellati dopo l'elaborazione.`,
    analysisComplete: `✅ Analisi completata! Ricorda: i calcoli sono indicativi.`,
    pdfGenerated: `📄 PDF pronto! Portalo al CAF con gli scontrini originali.`,
    flagWarning: `⚠️ Alcune voci richiedono verifica CAF - evidenziate in giallo.`,
  },

  // CONSENT MODAL
  consent: {
    title: `📋 Prima di continuare`,
    body: `DEDOTTO.ai analizza gli scontrini per stimare le tue
possibili detrazioni IRPEF.

✓ I dati vengono elaborati e cancellati immediatamente
✓ Non conserviamo né trasmettiamo le tue informazioni
✓ I calcoli sono indicativi - consulta sempre un CAF

Continuando, accetti la nostra Privacy Policy e
confermi di aver compreso che questo strumento
non sostituisce la consulenza fiscale professionale.`,
    acceptButton: `Accetto e continuo`,
    privacyLink: `Leggi Privacy Policy`,
  },
} as const;

// Short versions for compact spaces
export const DISCLAIMERS_SHORT = {
  footer: `Strumento indicativo - verifica sempre con CAF o commercialista`,
  privacy: `Dati GDPR-compliant, cancellati dopo uso`,
  notAdvice: `Non sostituisce consulenza fiscale professionale`,
} as const;
