# Test Cases - Detrazioni Matcher 2026

## Test 1: Medicine Sopra Franchigia

**Input:**
```json
{
  "tipoSpesa": "medicine",
  "importo": 500,
  "data": "2026-01-15"
}
```

**Output Atteso:**
```json
{
  "detrazione": "medicine",
  "importoSpeso": 500,
  "recuperabile": 70.49,
  "aliquotaApplicata": 0.19,
  "franchigiaApplicata": 129,
  "motivo": "19% su 371.00€ (importo 500€ - franchigia 129€)",
  "flagVerifica": false
}
```

**Calcolo:** (500 - 129) × 0.19 = 371 × 0.19 = 70.49€

---

## Test 2: Medicine Sotto Franchigia

**Input:**
```json
{
  "tipoSpesa": "medicine",
  "importo": 100,
  "data": "2026-02-20"
}
```

**Output Atteso:**
```json
{
  "detrazione": "medicine",
  "importoSpeso": 100,
  "recuperabile": 0,
  "franchigiaApplicata": 129,
  "motivo": "Importo 100€ sotto franchigia annua 129€ - recuperabile 0€"
}
```

---

## Test 3: Palestra Sotto Limite

**Input:**
```json
{
  "tipoSpesa": "palestra",
  "importo": 150,
  "data": "2026-01-10"
}
```

**Output Atteso:**
```json
{
  "detrazione": "palestra",
  "importoSpeso": 150,
  "recuperabile": 28.50,
  "limiteApplicato": 210,
  "motivo": "19% su 150€ intero importo"
}
```

**Calcolo:** 150 × 0.19 = 28.50€

---

## Test 4: Palestra Sopra Limite

**Input:**
```json
{
  "tipoSpesa": "palestra",
  "importo": 400,
  "data": "2026-01-10"
}
```

**Output Atteso:**
```json
{
  "detrazione": "palestra",
  "importoSpeso": 400,
  "recuperabile": 39.90,
  "limiteApplicato": 210,
  "motivo": "19% su limite 210€ (speso 400€, eccedenza 190€ non detraibile)"
}
```

**Calcolo:** min(400, 210) × 0.19 = 210 × 0.19 = 39.90€

---

## Test 5: Asilo Nido

**Input:**
```json
{
  "tipoSpesa": "asilo",
  "importo": 3500,
  "data": "2026-03-01"
}
```

**Output Atteso:**
```json
{
  "detrazione": "asilo",
  "importoSpeso": 3500,
  "recuperabile": 631.75,
  "limiteApplicato": 3325,
  "motivo": "19% su 3325€ = 631.75€ (max detraibile 632€)"
}
```

**Calcolo:** min(3500, 3325) × 0.19 = 3325 × 0.19 = 631.75€ (< 632€ max)

---

## Test 6: Ristrutturazione

**Input:**
```json
{
  "tipoSpesa": "bonifico",
  "importo": 20000,
  "data": "2026-04-15"
}
```

**Output Atteso:**
```json
{
  "detrazione": "ristrutturazione",
  "importoSpeso": 20000,
  "recuperabile": 1000,
  "aliquotaApplicata": 0.50,
  "motivo": "50% di 20000€ = 10000€ ripartiti in 10 anni = 1000€/anno",
  "flagVerifica": true,
  "motivoFlag": "Importo elevato: verificare documentazione completa"
}
```

**Calcolo:** (20000 × 0.50) / 10 = 10000 / 10 = 1000€/anno

---

## Test 7: Categoria Non Riconosciuta

**Input:**
```json
{
  "tipoSpesa": "abbigliamento",
  "importo": 300,
  "data": "2026-01-20"
}
```

**Output Atteso:**
```json
{
  "detrazione": "altro",
  "importoSpeso": 300,
  "recuperabile": 0,
  "flagVerifica": true,
  "motivoFlag": "Verifica manuale CAF consigliata"
}
```

---

## Test 8: Data Anno Precedente

**Input:**
```json
{
  "tipoSpesa": "medicine",
  "importo": 200,
  "data": "2025-12-28"
}
```

**Output Atteso:**
```json
{
  "flagVerifica": true,
  "motivoFlag": "Data 2025-12-28 fuori anno fiscale 2026 - regole diverse potrebbero applicarsi"
}
```

---

## Test 9: Multi-Detrazioni

**Input:**
```json
[
  { "tipoSpesa": "medicine", "importo": 300 },
  { "tipoSpesa": "palestra", "importo": 200 },
  { "tipoSpesa": "asilo", "importo": 2000 }
]
```

**Output Atteso:**
```json
{
  "detrazioni": [
    { "detrazione": "medicine", "recuperabile": 32.49 },
    { "detrazione": "palestra", "recuperabile": 38.00 },
    { "detrazione": "asilo", "recuperabile": 380.00 }
  ],
  "totaleRecuperabile": 450.49
}
```

**Calcoli:**
- Medicine: (300-129) × 0.19 = 32.49€
- Palestra: 200 × 0.19 = 38.00€
- Asilo: 2000 × 0.19 = 380.00€
- **Totale: 450.49€**

---

## Test 10: Bonus Figli con ISEE

**Input:**
```json
{
  "tipo": "bonus_figli",
  "isee": 28000,
  "numeroFigli": 2
}
```

**Output Atteso:**
```json
{
  "detrazione": "bonus_figli",
  "recuperabile": 2190,
  "motivo": "Assegno Unico 2026: 950€ base + 145€ maggiorazione x 2 figli"
}
```

**Calcolo:** (950 + 145) × 2 = 1095 × 2 = 2190€

---

## Riepilogo Formule

| Categoria | Formula |
|-----------|---------|
| Medicine | `max(0, X - 129) × 0.19` |
| Palestra | `min(X, 210) × 0.19` |
| Asilo | `min(min(X, 3325) × 0.19, 632)` |
| Ristrutturazione | `min(X, 96000) × 0.50 / 10` |
| Veterinario | `max(0, min(X, 550) - 129) × 0.19` |
| Trasporti | `min(X, 250) × 0.19` |
| Bonus Figli | `(base_isee + 145) × N_figli` |
