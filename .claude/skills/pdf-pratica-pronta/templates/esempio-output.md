# Esempio Output PDF - Pratica Pronta

## Input di Test

```json
[
  {
    "detrazione": "medicine",
    "importoSpeso": 500,
    "recuperabile": 70.47,
    "aliquotaApplicata": 0.19,
    "franchigiaApplicata": 129.11,
    "motivo": "19% su 370,89€ (500 - 129,11 franchigia)",
    "flagVerifica": false,
    "note": "Franchigia annua cumulativa"
  },
  {
    "detrazione": "palestra",
    "importoSpeso": 250,
    "recuperabile": 39.90,
    "aliquotaApplicata": 0.19,
    "franchigiaApplicata": 0,
    "motivo": "19% su limite 210€",
    "flagVerifica": false,
    "note": "Figlio 12 anni"
  },
  {
    "detrazione": "asilo",
    "importoSpeso": 3200,
    "recuperabile": 632.00,
    "aliquotaApplicata": 0.19,
    "franchigiaApplicata": 0,
    "motivo": "19% su 3325€ max, tetto 632€",
    "flagVerifica": false,
    "note": "Figlio 2 anni"
  },
  {
    "detrazione": "ristrutturazione",
    "importoSpeso": 15000,
    "recuperabile": 750.00,
    "aliquotaApplicata": 0.50,
    "franchigiaApplicata": 0,
    "motivo": "50% in 10 rate = 750€/anno",
    "flagVerifica": true,
    "motivoFlag": "Verificare bonifico parlante",
    "note": "Lavori bagno"
  }
]
```

## Output Atteso

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│  PRATICA PRONTA                                                     │
│  DEDOTTO.ai - Stima Detrazioni IRPEF 2026                          │
│  Generato il: 21 gennaio 2026                                       │
│  ───────────────────────────────────────────────────────────────── │
│                                                                     │
│  RIEPILOGO DETRAZIONI                                               │
│  ┌───────────────┬──────────┬─────────────┬─────────┬────────────┐ │
│  │ Categoria     │ Speso €  │ Recuper. €  │ Aliq.   │ Rigo 730   │ │
│  ├───────────────┼──────────┼─────────────┼─────────┼────────────┤ │
│  │ Medicine      │   500,00 │      70,47  │   19%   │ E1-E5      │ │
│  │ Palestra      │   250,00 │      39,90  │   19%   │ E8 cod.16  │ │
│  │ Asilo         │ 3.200,00 │     632,00  │   19%   │ E8 cod.33  │ │
│  │ Ristrutturaz. │15.000,00 │     750,00  │   50%   │ ⚠ E41-E43  │ │  ← giallo
│  ├───────────────┼──────────┼─────────────┼─────────┼────────────┤ │
│  │ TOTALE        │18.950,00 │   1.492,37  │         │            │ │  ← verde
│  └───────────────┴──────────┴─────────────┴─────────┴────────────┘ │
│                                                                     │
│  ISTRUZIONI PER MODELLO 730/2026                                    │
│  • Spese sanitarie: Quadro E, righi E1-E5 → 19% oltre 129,11€      │
│  • Ristrutturazioni: Quadro E, righi E41-E43 → 50% in 10 rate      │
│  • Asilo Nido: Quadro E, rigo E8 cod.33 → max 632€                 │
│  • Sport figli: Quadro E, rigo E8 cod.16 → 19% su max 210€         │
│                                                                     │
│  ⚠ IMPORTANTE: Portare scontrini/fatture ORIGINALI al CAF          │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ DISCLAIMER                                                   │   │
│  │ Documento informativo - NON sostituisce consulenza CAF.     │   │
│  │ Calcoli indicativi basati su normativa gennaio 2026.        │   │
│  │ Dati trattati secondo GDPR, cancellati dopo generazione.    │   │
│  │ DEDOTTO.ai non assume responsabilità per errori.            │   │
│  └─────────────────────────────────────────────────────────────┘   │
│  ───────────────────────────────────────────────────────────────── │
│  Generato da DEDOTTO.ai | dedotto.ai              Pagina 1 di 1    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Risultato API

```json
{
  "success": true,
  "base64": "JVBERi0xLjcKCjEgMCBvYmoKPDwKL1R5cGUgL0NhdGF...",
  "filename": "pratica-dedotto-2026-01-21.pdf",
  "totaleSpeso": 18950.00,
  "totaleRecuperabile": 1492.37,
  "numeroDetrazioni": 4,
  "numeroPagine": 1,
  "dimensioneKB": 145
}
```

## Download Client-Side

```typescript
// In React component
const handleDownload = async () => {
  const response = await fetch('/api/generate-pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ detrazioni }),
  });

  const { base64, filename } = await response.json();

  // Convert and download
  const byteCharacters = atob(base64);
  const byteArray = new Uint8Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteArray[i] = byteCharacters.charCodeAt(i);
  }

  const blob = new Blob([byteArray], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
};
```

## Casi Speciali

### Nessuna Detrazione

```
┌─────────────────────────────────────────────┐
│                                             │
│  PRATICA PRONTA                             │
│  ─────────────────────────────────────────  │
│                                             │
│     Nessuna detrazione trovata              │
│                                             │
│  Carica altri scontrini per trovare         │
│  potenziali detrazioni IRPEF.               │
│                                             │
│  Ricorda: medicine, asilo, palestra figli,  │
│  ristrutturazioni, spese veterinarie...     │
│                                             │
└─────────────────────────────────────────────┘
```

### Tutte con Flag Verifica

```
┌─────────────────────────────────────────────┐
│                                             │
│  ⚠ ATTENZIONE                               │
│                                             │
│  Tutte le detrazioni richiedono verifica    │
│  manuale con CAF o commercialista.          │
│                                             │
│  Motivi comuni:                             │
│  - Categoria non riconosciuta               │
│  - Importi elevati                          │
│  - Documentazione incompleta                │
│                                             │
└─────────────────────────────────────────────┘
```

## Colori Utilizzati

| Elemento | Colore | RGB |
|----------|--------|-----|
| Header/Titoli | Blu DEDOTTO | (38, 97, 217) |
| Recuperabile | Verde | (33, 140, 33) |
| Flag Verifica | Rosso | (204, 26, 26) |
| Riga Flag BG | Giallo chiaro | (255, 243, 204) |
| Righe alternate | Grigio | (242, 242, 242) |
| Testo normale | Nero | (0, 0, 0) |
| Disclaimer | Grigio medio | (153, 153, 153) |
