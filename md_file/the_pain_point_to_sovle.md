source of true : 

Con il pivot che abbiamo visto (fee fissa + lead gen CAF):

Utente paga 19 € upfront → "Pratica Pronta" PDF con tutte le detrazioni dimenticate che hai trovato (valore medio recuperabile 500 € → utente percepisce ROI 25x)
Lead a CAF partner → incassi 30-50 € extra per utente qualificato
Reminder push/email → utente torna ogni anno per nuovi scontrini → recurring revenue




# ddevo verificare che le detrazioni irpef ci sono tutti e sono giuste

# questi qua sono imporanti ma prima devo verificare questi punti importanti fondamentiali 

● Ecco il report completo della ricerca approfondita:     
     
  ---                                                                                                                                          DEDOTTO.ai - MVP Analysis Report                                                                                                         
                                                                                                                                       
  Stato Complessivo: ~55% Pronto                                                                                                             
  ┌────────────────┬───────────────┐                                                                                                           │      Area      │ Completamento │                                                                                                       
  ├────────────────┼───────────────┤
  │ Frontend       │ 85%           │
  ├────────────────┼───────────────┤
  │ Backend        │ 60%           │
  ├────────────────┼───────────────┤
  │ Infrastructure │ 40%           │
  └────────────────┴───────────────┘
  ---
  COSA FUNZIONA
  ┌───────────────────────────┬─────────────────┐
  │        Componente         │      Stato      │
  ├───────────────────────────┼─────────────────┤
  │ Landing page WOW          │ ✅ Completo     │
  ├───────────────────────────┼─────────────────┤
  │ Upload scontrini          │ ✅ Funziona     │
  ├───────────────────────────┼─────────────────┤
  │ OCR (Tesseract.js)        │ ✅ Funziona     │
  ├───────────────────────────┼─────────────────┤
  │ Matching detrazioni IRPEF │ ✅ Funziona     │
  ├───────────────────────────┼─────────────────┤
  │ Generazione PDF           │ ✅ Funziona     │
  ├───────────────────────────┼─────────────────┤
  │ Payment UI                │ ✅ Mock         │
  ├───────────────────────────┼─────────────────┤
  │ OAuth (Google/Apple)      │ ✅ Configurato  │
  ├───────────────────────────┼─────────────────┤
  │ Service Worker            │ ✅ Scritto      │
  ├───────────────────────────┼─────────────────┤
  │ Design responsive         │ ✅ Mobile-first │
  └───────────────────────────┴─────────────────┘
  ---
  COSA MANCA (Critico per MVP)

  1. Database - COMPLETAMENTE ASSENTE

  - Nessuna persistenza dati
  - Risultati persi al refresh
  - Nessuno storico pratiche

  2. Pagine Mancanti

  - /login - Pagina login (referenziata ma non esiste)
  - /profile - Profilo utente
  - /history - Storico pratiche
  - /payment-success - Conferma pagamento

  3. Payment Reale - Solo MOCK

  - Stripe non integrato
  - Webhook mancante
  - Nessuna validazione carta server-side

  4. PWA Icons - MANCANTI

  - Icone app non presenti in /public/icons/
  - Manifest le referenzia ma 404

  5. Service Worker Registration - NON ATTIVO

  - sw.js esiste ma non registrato nel codice
  - PWA non installabile

  6. Email - NON IMPLEMENTATO

  - Nessun invio report
  - Nessuna conferma registrazione

  ---
  API Endpoints Mancanti
  ┌─────────────────────────────┬──────────────────┐
  │          Endpoint           │      Scopo       │
  ├─────────────────────────────┼──────────────────┤
  │ GET /api/user/profile       │ Profilo utente   │
  ├─────────────────────────────┼──────────────────┤
  │ GET /api/user/practices     │ Storico pratiche │
  ├─────────────────────────────┼──────────────────┤
  │ POST /api/payment/webhook   │ Stripe webhook   │
  ├─────────────────────────────┼──────────────────┤
  │ POST /api/email/send-report │ Invio PDF email  │
  └─────────────────────────────┴──────────────────┘
  ---
  Dipendenze Mancanti

  ❌ Database driver (prisma, drizzle, mongodb)
  ❌ @stripe/stripe-js
  ❌ stripe (server)
  ❌ nodemailer o resend (email)

  ---
  8 QUICK WINS per MVP (70%+)
  ┌─────┬───────────────────────────────────────┬─────────┐
  │  #  │                 Task                  │ Impatto │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 1   │ Aggiungere Database (Supabase/Prisma) │ Alto    │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 2   │ Integrare Stripe reale                │ Alto    │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 3   │ Creare pagina /login                  │ Alto    │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 4   │ Creare pagina profilo utente          │ Medio   │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 5   │ Creare storico pratiche               │ Medio   │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 6   │ Registrare Service Worker             │ Medio   │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 7   │ Aggiungere PWA icons                  │ Basso   │
  ├─────┼───────────────────────────────────────┼─────────┤
  │ 8   │ Setup email (Resend)                  │ Medio   │
  └─────┴───────────────────────────────────────┴─────────┘
  ---
  Vuoi che inizi a implementare uno di questi task? Suggerisco di partire dal Service Worker registration e PWA icons (quick win) oppure dal 
  Database + Login (fondamentale per MVP).

