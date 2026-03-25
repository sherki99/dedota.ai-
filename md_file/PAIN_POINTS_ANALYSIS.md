# DEDOTTO.ai - Pain Points Analysis
## Come la Codebase Risolve (o Non Risolve) i Problemi degli Utenti

---

## RIEPILOGO PAIN POINTS

| # | Pain Point | Impatto | Status Codebase | Priorità |
|---|------------|---------|-----------------|----------|
| 1 | Ignoranza Regole/Franchigie | 30-40% | ✅ RISOLTO | - |
| 2 | Scontrini Persi/Non Organizzati | 20-25% | ⚠️ PARZIALE | ALTA |
| 3 | Dimenticano Rate Multi-Anno | 15-20% | ⚠️ PARZIALE | ALTA |
| 4 | Falsa Sicurezza Precompilato | 10-15% | ✅ RISOLTO | - |
| 5 | Paura Errori + Pigrizia | 10-15% | ✅ RISOLTO | - |
| 6 | Nessun Reminder/Abitudine | 5-10% | ❌ MANCANTE | MEDIA |
| 7 | Cambia Vita/Reddito | 5% | ❌ MANCANTE | BASSA |

---

## ANALISI DETTAGLIATA

---

### 1. IGNORANZA DELLE REGOLE/FRANCHIGIE/SOGLIE (30-40%)

> **Pain Point**: Non sanno che medicine detraibili solo >129€, o bonus figli 950€ ha soglia reddito. Perdono 200-400€ pensando "non vale per me".

#### STATO: ✅ RISOLTO

#### Cosa Fa la Codebase

**File**: `src/lib/matcher-service.ts` (723 linee)

```typescript
// Franchigia €129.11 implementata correttamente
medicine: {
  aliquota: 0.19,
  franchigia: 129.11,  // ✅ Applicata automaticamente
  limite: null,
  rigo730: 'E1-E5',
  note: 'Franchigia €129,11 cumulativa annua...'
}
```

**Funzioni di calcolo**:
- `calcMedicine()` → Applica automaticamente franchigia €129.11
- `calcAsilo()` → Applica limite €3,325 e max detrazione €632
- `calcPalestra()` → Applica limite €210/figlio
- Tutte le 17 categorie hanno regole corrette

**Output PDF** (`src/lib/pdf-service.ts`):
- Mostra aliquota applicata
- Mostra franchigia applicata
- Mostra limite applicato
- Spiega il calcolo nel campo `motivo`

**Esempio output**:
```
Spese mediche: €600 speso → €89.47 recuperabile
Motivo: "19% su €470.89 (dopo franchigia €129,11)"
```

#### Cosa Manca

| Mancanza | Impatto | Soluzione |
|----------|---------|-----------|
| **Bonus Figli** 950-1.220€ | ALTO | Aggiungere categoria `bonus_figli` con soglie reddito |
| Spiegazione educativa | MEDIO | Aggiungere tooltip/FAQ su ogni regola |

#### TODO Consigliati
```typescript
// Aggiungere in matcher-service.ts
bonus_figli: {
  aliquota: 1.0,  // Detrazione diretta
  franchigia: 0,
  limite: null,
  maxDetrazione: 950,  // o 1220 per under 3
  rigo730: 'Da verificare',
  note: 'Detrazione figli a carico. Soglie reddito applicabili.',
  sogliaReddito: 95000,  // Oltre = riduzione progressiva
}
```

---

### 2. SCONTRINI/RICEVUTE PERSI O NON ORGANIZZATI (20-25%)

> **Pain Point**: Farmacia privata, palestra figli, libri scolastici – buttati dopo mesi. Frustrazione "dove l'ho messo?"

#### STATO: ⚠️ PARZIALE

#### Cosa Fa la Codebase

**OCR funzionante** (`src/lib/ocr-service.ts`):
- ✅ Scatta foto e analizza in <5 secondi
- ✅ Estrae tipo, importo, data
- ✅ 18 categorie riconosciute
- ✅ LLM fallback se confidence bassa

**Dashboard** (`src/app/dashboard/page.tsx`):
- ✅ Upload multiplo (fino a 20 immagini)
- ✅ Preview immagini
- ✅ Analisi batch
- ✅ PDF combinato

#### Cosa Manca

| Mancanza | Impatto | Soluzione |
|----------|---------|-----------|
| **Storage scontrini** | CRITICO | Database per salvare cronologia |
| **Cronologia spese** | ALTO | Mostrare lista spese passate |
| **Accumulatore annuo** | ALTO | Sommare franchigia cumulativa |
| **Export dati** | MEDIO | CSV/JSON delle spese |

#### TODO Consigliati

```typescript
// 1. Aggiungere Firebase/Supabase
// src/lib/db.ts (NUOVO FILE)
interface StoredReceipt {
  id: string;
  userId: string;
  imageHash: string;      // Per evitare duplicati
  tipoSpesa: TipoSpesa;
  importo: number;
  data: string;
  createdAt: Date;
  annoFiscale: number;
}

// 2. Endpoint per salvare
// POST /api/receipts
// GET /api/receipts?anno=2026

// 3. UI cronologia
// /dashboard/history - Lista spese salvate
```

**Valore aggiunto**: "Non perdi più scontrini - li salviamo noi"

---

### 3. DIMENTICANO RATE MULTI-ANNO (15-20%)

> **Pain Point**: Ristrutturazioni 50% in 10 anni – inseriscono primo anno, poi scordano. Perdita cumulativa 500-2.000€.

#### STATO: ⚠️ PARZIALE

#### Cosa Fa la Codebase

**Calcolo rate** (`src/lib/matcher-service.ts`):
```typescript
// ✅ Calcola correttamente rata annua
function calcRistrutturazione(importo, rules, isPrimaCasa) {
  const recuperabileTotale = min(importo, limite) * aliquota;
  const recuperabileAnnuo = recuperabileTotale / 10;  // ✅ Divide per 10 anni

  return {
    recuperabile: recuperabileAnnuo,
    motivo: `50% in 10 rate: €${recuperabileAnnuo}/anno (totale €${recuperabileTotale})`
  };
}
```

**PDF mostra**:
- ✅ "50% in 10 rate annuali"
- ✅ Importo annuo vs totale
- ✅ Note su bonifico parlante

#### Cosa Manca

| Mancanza | Impatto | Soluzione |
|----------|---------|-----------|
| **Tracking rate usate** | CRITICO | Database: anno 1/10, 2/10, etc. |
| **Reminder annuale** | CRITICO | Push/email "Ricorda rata 2026" |
| **Import rate esistenti** | ALTO | Form per inserire ristrutturazioni passate |
| **Scadenza rate** | MEDIO | Alert "Ultima rata 2030" |

#### TODO Consigliati

```typescript
// 1. Schema database
interface MultiYearDeduction {
  id: string;
  userId: string;
  tipo: 'ristrutturazione' | 'mobili';
  importoTotale: number;
  annoInizio: number;     // Es. 2024
  annoFine: number;       // Es. 2033 (10 anni)
  rateUsate: number[];    // [2024, 2025] = già inserite
  rateMancanti: number[]; // [2026, 2027, ...] = da ricordare
}

// 2. Reminder system
// Cron job o Firebase scheduled function
// Invia email/push a gennaio: "Hai 3 rate ristrutturazione da inserire nel 730"

// 3. UI dedicata
// /dashboard/multi-year - Gestione rate pluriennali
```

**Valore aggiunto**: "Non perdi più le rate - ti ricordiamo noi ogni anno"

---

### 4. FALSA SICUREZZA DAL PRECOMPILATO (10-15%)

> **Pain Point**: Agenzia precompila solo conosciuto (mutuo, SSN) – manca 50%. Illusione "tutto ok".

#### STATO: ✅ RISOLTO

#### Cosa Fa la Codebase

**Landing page** (`src/app/page.tsx`):
```tsx
// ✅ Messaging chiaro
<p className="text-2xl text-[#F97316] font-bold">
  400-800€ medi persi ogni anno
</p>
<p className="text-gray-500">
  La burocrazia italiana è complessa, noi la rendiamo invisibile.
</p>
```

**Categorie non nel precompilato** (tutte implementate):
- ✅ Palestra figli
- ✅ Libri scolastici (in `istruzione`)
- ✅ Farmacia privata
- ✅ Donazioni
- ✅ Trasporti pubblici
- ✅ Badante/colf
- ✅ Previdenza complementare

**Disclaimers** (`src/lib/disclaimers.ts`):
```typescript
results: {
  sottoTotale: `💡 Il totale recuperabile è una stima. L'importo effettivo
  dipende dalla tua situazione fiscale complessiva...`
}
```

#### Cosa Manca

| Mancanza | Impatto | Soluzione |
|----------|---------|-----------|
| Confronto con precompilato | BASSO | Feature "Cosa manca al tuo precompilato" |

#### Miglioramento Opzionale

```tsx
// Landing page - Aggiungere sezione
<section>
  <h2>Cosa NON c'è nel 730 precompilato</h2>
  <ul>
    <li>Palestra figli 5-18 anni (19% su €210)</li>
    <li>Farmacia pagata in contanti</li>
    <li>Abbonamento metro/bus</li>
    <li>Donazioni a ONLUS</li>
    ...
  </ul>
</section>
```

---

### 5. PAURA ERRORI/CONTROLLI + PIGRIZIA (10-15%)

> **Pain Point**: Non inseriscono spese "dubbie" (donazioni 26%, funebri 19%) per paura sanzioni 30%. Blocco mentale.

#### STATO: ✅ RISOLTO

#### Cosa Fa la Codebase

**Disclaimers ovunque** (`src/lib/disclaimers.ts`):
```typescript
// ✅ 25+ testi legali
pdf: {
  footer: `DISCLAIMER: Documento puramente informativo e indicativo.
  NON costituisce consulenza fiscale...`
}

consent: {
  body: `✓ I calcoli sono indicativi - consulta sempre un CAF`
}
```

**flagVerifica** (`src/lib/matcher-service.ts`):
```typescript
// ✅ Flag automatico per casi dubbi
return {
  flagVerifica: true,
  motivoFlag: 'Verifica manuale CAF - tipo spesa non classificato'
};
```

**PDF evidenzia** (`src/lib/pdf-service.ts`):
- ✅ Righe gialle per `flagVerifica: true`
- ✅ "!" accanto alle voci da verificare
- ✅ Istruzioni "Porta al CAF con originali"

**Upload UX progressivo** (`src/app/dashboard/page.tsx`):
- ✅ Un file alla volta (non overwhelming)
- ✅ Progress bar
- ✅ "Puoi caricarne quanti vuoi"

#### Cosa Manca

| Mancanza | Impatto | Soluzione |
|----------|---------|-----------|
| Guida "È sicuro?" per categoria | BASSO | Tooltip con % rischio |

---

### 6. NESSUN REMINDER/ABITUDINE (5-10%)

> **Pain Point**: Ricordano 730 a giugno – tardi per scontrini 2025. Ciclo vizioso.

#### STATO: ❌ MANCANTE

#### Cosa Fa la Codebase

**NIENTE** - Zero sistema reminder

#### Cosa Manca

| Mancanza | Impatto | Soluzione |
|----------|---------|-----------|
| **Push notifications** | CRITICO | PWA push + service worker |
| **Email reminder** | CRITICO | SendGrid integration |
| **Calendario scadenze** | ALTO | Scadenze 730, rate, etc. |
| **Reminder periodico** | MEDIO | "Hai caricato scontrini questo mese?" |

#### TODO Consigliati

```typescript
// 1. Database reminders (come da Source of Truth)
interface Reminder {
  id: string;
  userId: string;
  tipo: 'rata_ristrutturazione' | 'scadenza_730' | 'nuova_detrazione' | 'monthly_check';
  scheduledAt: Date;
  sentAt?: Date;
  message: string;
}

// 2. SendGrid integration
// src/lib/email-service.ts (NUOVO FILE)
import sgMail from '@sendgrid/mail';

export async function sendReminder(email: string, reminder: Reminder) {
  await sgMail.send({
    to: email,
    from: 'noreply@dedotto.ai',
    subject: 'DEDOTTO.ai - Ricorda le tue detrazioni',
    html: getReminderTemplate(reminder)
  });
}

// 3. Cron/scheduled jobs
// Firebase Functions o Vercel Cron
// - 1 Gennaio: "Nuovo anno fiscale! Inizia a caricare scontrini"
// - 1 Aprile: "730 apre tra 2 settimane - hai tutto pronto?"
// - 1 Giugno: "Scadenza 730 tra 30 giorni!"
// - Ogni mese: "Hai caricato scontrini questo mese?"

// 4. PWA Push notifications
// Aggiornare sw.js per push
self.addEventListener('push', (event) => {
  const data = event.data.json();
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/icons/icon-192.png'
  });
});
```

**Valore aggiunto**: "Non dimenticare mai più - ti ricordiamo noi"

---

### 7. CAMBIA VITA/REDDITO (5%)

> **Pain Point**: Nuovo figlio, mutuo, lavoro – non aggiornano. Opportunità perse.

#### STATO: ❌ MANCANTE

#### Cosa Fa la Codebase

**NIENTE** - Zero tracking situazione utente

#### Cosa Manca

| Mancanza | Impatto | Soluzione |
|----------|---------|-----------|
| **Profilo utente** | ALTO | Form situazione familiare |
| **Suggerimenti proattivi** | MEDIO | "Hai un figlio? Ecco le detrazioni" |
| **Monitoraggio cambiamenti** | BASSO | Alert su nuove detrazioni disponibili |

#### TODO Consigliati

```typescript
// 1. Profilo utente esteso
interface UserProfile {
  id: string;
  email: string;

  // Situazione familiare
  statoCivile: 'single' | 'sposato' | 'convivente';
  numeroFigli: number;
  etaFigli: number[];  // Per calcolare sport figli, asilo, etc.

  // Situazione economica
  fasciaReddito: '<15k' | '15-30k' | '30-50k' | '50-80k' | '>80k';
  tipoContratto: 'dipendente' | 'autonomo' | 'pensionato';

  // Casa
  tipologiaAbitazione: 'proprietà' | 'affitto' | 'comodato';
  hasMutuo: boolean;
  hasRistrutturazione: boolean;

  // Altro
  hasBadante: boolean;
  hasFondoPensione: boolean;

  lastUpdated: Date;
}

// 2. Suggerimenti automatici
function getSuggestedDetrazioni(profile: UserProfile): string[] {
  const suggestions = [];

  if (profile.numeroFigli > 0) {
    suggestions.push('Hai figli? Controlla: asilo nido, sport, istruzione');
    if (profile.etaFigli.some(eta => eta >= 5 && eta <= 18)) {
      suggestions.push('Figli 5-18 anni: detrai palestra fino a €210/figlio');
    }
  }

  if (profile.tipologiaAbitazione === 'affitto') {
    suggestions.push('Sei in affitto? Potresti avere €150-300 di detrazione');
  }

  if (profile.hasMutuo) {
    suggestions.push('Hai un mutuo? Detrai interessi fino a €760/anno');
  }

  return suggestions;
}

// 3. Onboarding wizard
// /onboarding - 5 domande rapide sulla situazione
// Poi dashboard personalizzata con suggerimenti
```

**Valore aggiunto**: "Ti conosciamo - ti suggeriamo le detrazioni giuste per te"

---

## RIEPILOGO IMPLEMENTAZIONI NECESSARIE

### Priorità ALTA (Core Value)

| Feature | Pain Point | Effort | Impact |
|---------|------------|--------|--------|
| Database Firebase | #2, #3, #6 | 2-3 giorni | ALTO |
| Reminder system | #6 | 2-3 giorni | ALTO |
| Rate multi-anno tracking | #3 | 1-2 giorni | ALTO |
| Bonus figli detrazione | #1 | 0.5 giorni | MEDIO |

### Priorità MEDIA (Nice to Have)

| Feature | Pain Point | Effort | Impact |
|---------|------------|--------|--------|
| Profilo utente | #7 | 2 giorni | MEDIO |
| Cronologia spese | #2 | 1-2 giorni | MEDIO |
| Email SendGrid | #6 | 1 giorno | MEDIO |
| Push notifications | #6 | 1 giorno | MEDIO |

### Priorità BASSA (Future)

| Feature | Pain Point | Effort | Impact |
|---------|------------|--------|--------|
| Suggerimenti proattivi | #7 | 2-3 giorni | BASSO |
| Confronto precompilato | #4 | 1 giorno | BASSO |
| Onboarding wizard | #7 | 2 giorni | BASSO |

---

## QUICK WINS (Implementabili Subito)

### 1. Aggiungere Bonus Figli (0.5 giorni)

```typescript
// In matcher-service.ts, aggiungere:
bonus_figli: {
  aliquota: 0,  // Detrazione fissa
  franchigia: 0,
  limite: null,
  maxDetrazione: 950,
  rigo730: 'Verificare',
  note: 'Detrazione figli a carico €950 (€1.220 under 3). Soglie reddito.',
}

// In ocr-service.ts, pattern:
bonus_figli: [
  /figlio\s*a\s*carico/i,
  /detrazione\s*figli/i,
  /assegno\s*unico/i,
]
```

### 2. Migliorare Landing con Pain Points (0.5 giorni)

```tsx
// In page.tsx, aggiungere sezione:
<section className="py-20 bg-red-50">
  <h2>Perché perdi 400-800€ ogni anno?</h2>
  <div className="grid grid-cols-3">
    <Card>
      <Icon>📋</Icon>
      <h3>Regole complicate</h3>
      <p>Franchigie, soglie, rate... noi calcoliamo tutto</p>
    </Card>
    <Card>
      <Icon>🧾</Icon>
      <h3>Scontrini persi</h3>
      <p>Scatta e salva - non perdi più nulla</p>
    </Card>
    <Card>
      <Icon>⏰</Icon>
      <h3>Dimentichi le rate</h3>
      <p>Ti ricordiamo ogni anno le tue detrazioni</p>
    </Card>
  </div>
</section>
```

### 3. Aggiungere Note Educative nel PDF (0.5 giorni)

```typescript
// In pdf-service.ts, aggiungere sezione:
const educationalNotes = [
  '💡 Spese mediche: accumula scontrini - la franchigia €129 è ANNUA',
  '💡 Ristrutturazioni: conserva i bonifici - le rate durano 10 ANNI',
  '💡 Figli: sport, asilo, scuola - ogni spesa conta',
  '💡 Il 730 precompilato NON include tutto - controlla sempre',
];
```

---

## CONCLUSIONE

### Cosa Funziona Bene
- ✅ OCR scontrini veloce
- ✅ Calcolo regole IRPEF corretto
- ✅ PDF "Pratica Pronta" chiaro
- ✅ Disclaimers legali ovunque
- ✅ UX semplice e progressiva

### Cosa Manca per Massimizzare Valore
- ❌ **Database** per salvare spese (core)
- ❌ **Reminder system** per non dimenticare (core)
- ❌ **Tracking rate multi-anno** (alto impatto)
- ❌ **Profilo utente** per suggerimenti personalizzati

### ROI Stimato delle Implementazioni

| Feature | Costo Dev | Valore Utente | ROI |
|---------|-----------|---------------|-----|
| Database + cronologia | 3 giorni | "Non perdo più scontrini" | ALTO |
| Reminders | 3 giorni | "Non dimentico più nulla" | ALTO |
| Rate tracking | 2 giorni | "Recupero 500€+ rate dimenticate" | ALTO |
| Profilo + suggerimenti | 4 giorni | "Mi dice cosa posso detrarre" | MEDIO |

---

*Documento generato per confronto con pain points originali.*
*Ultimo aggiornamento: 22 Gennaio 2026*
