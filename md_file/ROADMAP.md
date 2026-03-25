# DEDOTTO.ai - Roadmap MVP

## Stato Attuale: Skills Pronte ✅

```
.claude/skills/
├── 1. code-vibe-expert          ✅ Ready
├── 2. ocr-scontrini-master      ✅ Ready
├── 3. detrazioni-matcher-2026   ✅ Ready
├── 4. pdf-pratica-pronta        ✅ Ready
├── 5. frontend-upload-flow      ✅ Ready
├── 6. backend-api-langgraph     ✅ Ready
├── 7. disclaimer-legal          ✅ Ready
└── 8. llm-smart-fallback        ✅ Ready (Azure OpenAI)
```

---

## FASE 1: Setup Progetto Base
**Tempo stimato: 1 sessione**

### Step 1.1: Inizializza Next.js
```
/code-vibe-expert Inizializza progetto Next.js 14 con TypeScript, Tailwind, App Router.
Crea struttura cartelle: app/, lib/, components/, types/
```

### Step 1.2: Configura Dependencies
```
/code-vibe-expert Installa e configura package.json con:
- tesseract.js, pdf-lib, zod, openai (per Azure)
- sharp per image processing
- Configura tsconfig.json strict
```

### Step 1.3: Setup Environment
```
/code-vibe-expert Crea .env.example con tutte le variabili Azure OpenAI e config
```

**Output atteso:**
- [ ] Progetto Next.js funzionante
- [ ] `npm run dev` senza errori
- [ ] Struttura cartelle corretta

---

## FASE 2: Backend API
**Tempo stimato: 2 sessioni**

### Step 2.1: OCR Service
```
/ocr-scontrini-master Implementa lib/ocr-service.ts completo con:
- Tesseract.js per OCR
- Pre-processing immagine con Sharp
- Pattern matching per tipoSpesa, importo, data
- Export funzione processOCR()
```

### Step 2.2: LLM Fallback Service
```
/llm-smart-fallback Implementa lib/llm-service.ts con Azure OpenAI:
- ocrFallbackLLM() per quando Tesseract fallisce
- classifySpesaLLM() per categorie ambigue
- matcherFallbackLLM() per calcoli complessi
- anonymizeText() per privacy
```

### Step 2.3: Matcher Service
```
/detrazioni-matcher-2026 Implementa lib/matcher-service.ts con:
- Tutte le regole IRPEF 2026 (medicine 19%, ristrutturazioni 50%, etc.)
- Funzione matchDetrazione()
- Integrazione con LLM fallback se categoria "altro"
```

### Step 2.4: PDF Service
```
/pdf-pratica-pronta Implementa lib/pdf-service.ts con:
- Generazione PDF con pdf-lib
- Template "Pratica Pronta" professionale
- Disclaimer legale nel footer
- Export generatePDF() che ritorna base64
```

### Step 2.5: API Route
```
/backend-api-langgraph Crea app/api/analyze/route.ts:
- POST endpoint che riceve base64 immagine
- Workflow: OCR → (LLM fallback) → Matcher → PDF
- Response JSON con detrazioni + pdfBase64
- Error handling completo
```

**Output atteso:**
- [ ] `POST /api/analyze` funzionante
- [ ] Test con curl + immagine base64
- [ ] Response con detrazioni e PDF

---

## FASE 3: Frontend PWA
**Tempo stimato: 2 sessioni**

### Step 3.1: Layout e Theme
```
/frontend-upload-flow Crea app/layout.tsx con:
- Metadata PWA (title, description, theme-color)
- Font system-ui
- TailwindCSS configurato
- Link a manifest.json
```

### Step 3.2: Home Page
```
/frontend-upload-flow Crea app/page.tsx:
- Hero section con CTA "Analizza Scontrino"
- Come funziona (3 step)
- Disclaimer footer (usa Skill 7)
```

### Step 3.3: Upload Page (Core)
```
/frontend-upload-flow Crea app/upload/page.tsx completo:
- Componente CameraCapture (MediaDevices API)
- Componente FileUpload
- Preview immagine
- Bottone "Analizza" che chiama /api/analyze
- Loading state
- Gestione errori con fallback manuale
```

### Step 3.4: Risultati Component
```
/frontend-upload-flow Crea components/ResultsCard.tsx:
- Tabella detrazioni trovate
- Totale recuperabile evidenziato
- Flag verifica per righe incerte
- Bottone "Genera PDF"
- Download automatico PDF
```

### Step 3.5: PWA Config
```
/frontend-upload-flow Crea:
- public/manifest.json
- public/sw.js (service worker)
- public/offline.html
- Icons placeholder
```

### Step 3.6: Disclaimer Components
```
/disclaimer-legal Crea components/Disclaimer.tsx con:
- DisclaimerFooter per tutte le pagine
- DisclaimerBanner per upload
- DisclaimerPDF per risultati
- Privacy notice per camera
```

**Output atteso:**
- [ ] Flow completo: foto → analizza → risultati → PDF
- [ ] PWA installabile
- [ ] Offline page funzionante
- [ ] Mobile responsive

---

## FASE 4: Test & Fix
**Tempo stimato: 1 sessione**

### Step 4.1: Test OCR
```
/ocr-scontrini-master Testa OCR con immagini esempio:
- Scontrino farmacia chiaro
- Scontrino sfocato (deve attivare LLM fallback)
- Ricevuta palestra
- Verifica confidence e risultati
```

### Step 4.2: Test Matcher
```
/detrazioni-matcher-2026 Testa calcoli con casi:
- Medicine 500€ → 70.47€ recuperabili
- Medicine 100€ → 0€ (sotto franchigia)
- Palestra 300€ → 39.90€ (limite 210€)
- Ristrutturazione 20000€ → 1000€/anno
```

### Step 4.3: Test E2E
```
/code-vibe-expert Testa flow completo:
1. Apri http://localhost:3000
2. Vai a /upload
3. Carica immagine test
4. Verifica risultati
5. Scarica PDF
6. Controlla contenuto PDF
```

### Step 4.4: Fix Issues
```
/code-vibe-expert Per ogni bug trovato:
- Identifica causa
- Applica fix
- Ri-testa
```

**Output atteso:**
- [ ] Tutti i test passano
- [ ] Nessun errore console
- [ ] PDF generato correttamente

---

## FASE 5: Deploy
**Tempo stimato: 1 sessione**

### Step 5.1: Prepare for Deploy
```
/code-vibe-expert Prepara per produzione:
- Verifica .env.example completo
- Aggiungi .gitignore
- Build test: npm run build
- Fix eventuali errori build
```

### Step 5.2: Deploy Vercel
```
/code-vibe-expert Deploy su Vercel:
- Connetti repo GitHub
- Configura environment variables (Azure keys)
- Deploy
- Testa URL produzione
```

### Step 5.3: Post-Deploy Check
```
/code-vibe-expert Verifica post-deploy:
- PWA installabile da mobile
- Camera funziona su HTTPS
- API risponde correttamente
- PDF download funziona
```

**Output atteso:**
- [ ] App live su Vercel
- [ ] URL pubblico funzionante
- [ ] PWA installabile

---

## Comandi Rapidi per Ogni Fase

### Se bloccato su OCR:
```
/ocr-scontrini-master Debug: [descrivi problema]
```

### Se bloccato su calcoli:
```
/detrazioni-matcher-2026 Verifica calcolo: [input] → [output atteso]
```

### Se bloccato su frontend:
```
/frontend-upload-flow Fix: [descrivi problema UI]
```

### Se bloccato su API:
```
/backend-api-langgraph Debug endpoint: [errore]
```

### Se serve testo legale:
```
/disclaimer-legal Genera: [sezione: home/upload/pdf/error]
```

### Se LLM non funziona:
```
/llm-smart-fallback Debug Azure OpenAI: [errore]
```

---

## Checklist Finale MVP

### Funzionalità Core
- [ ] Upload foto/file
- [ ] Camera mobile (posteriore)
- [ ] OCR estrazione testo
- [ ] LLM fallback se OCR fallisce
- [ ] Match detrazioni IRPEF 2026
- [ ] Calcolo recuperabile
- [ ] Generazione PDF
- [ ] Download PDF

### UI/UX
- [ ] Mobile-first responsive
- [ ] Loading states
- [ ] Error messages chiari
- [ ] Fallback input manuale
- [ ] PWA installabile
- [ ] Offline page

### Legal/Privacy
- [ ] Disclaimer home
- [ ] Disclaimer upload
- [ ] Disclaimer PDF footer
- [ ] Privacy notice camera
- [ ] GDPR compliance (no storage)

### Tech
- [ ] TypeScript strict
- [ ] Error handling completo
- [ ] Logging per debug
- [ ] Environment variables sicure
- [ ] Build senza errori

---

## Prossimo Comando da Eseguire

**INIZIA CON:**
```
/code-vibe-expert Inizializza progetto Next.js 14 per DEDOTTO.ai MVP.
Crea struttura: app/, lib/, components/, types/, public/
Installa: tesseract.js, pdf-lib, zod, openai, sharp
Configura TypeScript strict e Tailwind
```

---

## Note per Claude Code

1. **Usa le skills** - Ogni task ha una skill dedicata
2. **Non inventare** - Segui il codice già nelle skills
3. **Chiedi se bloccato** - L'utente è qui per aiutare
4. **Un passo alla volta** - Completa ogni step prima del prossimo
5. **Testa sempre** - Verifica che funzioni prima di procedere
