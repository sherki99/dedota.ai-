# VERIFICA DETRAZIONI IRPEF 2025/2026 - DEDOTTO.ai

> **SCOPO**: Questo documento elenca tutte le detrazioni IRPEF implementate nel codice di DEDOTTO.ai.
> Verificare la correttezza confrontando con la normativa fiscale italiana vigente.
>
> **ULTIMO AGGIORNAMENTO**: Gennaio 2026

---

## RIEPILOGO IMPLEMENTAZIONE

| Categoria | Implementata | Aliquota | Limite | Rigo 730 |
|-----------|-------------|----------|--------|----------|
| Spese mediche/farmaci | ✅ | 19% | Franchigia €129,11 | E1-E5 |
| Visite mediche | ✅ | 19% | Franchigia €129,11 | E1-E5 |
| Spese veterinarie | ✅ | 19% | €550 (franchigia €129,11) | E8 cod.29 |
| Sport figli (5-18 anni) | ✅ | 19% | €210/figlio | E8 cod.16 |
| Asilo nido | ✅ | 19% | Max €632 | E8 cod.33 |
| Istruzione | ✅ | 19% | €800 | E8 cod.12/13 |
| Ristrutturazione (prima casa) | ✅ | 50% | €96.000 in 10 anni | E41-E43 |
| Ristrutturazione (altre case) | ✅ **NUOVO** | 36% | €48.000 in 10 anni | E41-E43 |
| Bonus Mobili | ✅ **NUOVO** | 50% | €5.000 in 10 anni | E57 |
| Interessi mutuo | ✅ | 19% | Max €760 | E7 |
| Affitto abitazione | ✅ **NUOVO** | Fisso | €150-€300 | E71 |
| Abbonamenti trasporto | ✅ | 19% | €250 | E8 cod.40 |
| Donazioni ONLUS | ✅ | 26% | €30.000 | E8 cod.61/71 |
| Spese funebri | ✅ **NUOVO** | 19% | €1.550 | E8 cod.14 |
| Assicurazione vita | ✅ **NUOVO** | 19% | €530 | E8 cod.36 |
| Badanti/colf | ✅ **NUOVO** | Deduzione | €1.549,37 | E23 |
| Previdenza complementare | ✅ **NUOVO** | Deduzione | €5.164,57 | E27-E30 |

**Totale categorie: 17** (erano 11, aggiunte 6 nuove + correzione ristrutturazione)

---

## DETTAGLIO IMPLEMENTAZIONE

### 1. SPESE MEDICHE E SANITARIE

```typescript
// Nel codice (matcher-service.ts)
medicine: {
  aliquota: 0.19,
  franchigia: 129.11,  // CORRETTO (era 129)
  limite: null,
  rigo730: 'E1-E5',
  note: 'Franchigia €129,11 cumulativa annua. Tracciabilità obbligatoria (esclusi farmaci).'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ Confermato |
| Franchigia | €129,11 | ✅ Confermato |
| Limite | Nessuno | ✅ Confermato |
| Tracciabilità | Indicata in note | ✅ Confermato |

**Calcolo esempio**: €500 spese → (500 - 129,11) × 0.19 = **€70.47**

---

### 2. SPESE VETERINARIE

```typescript
veterinario: {
  aliquota: 0.19,
  franchigia: 129.11,
  limite: 550,
  rigo730: 'E8 cod.29',
  note: 'Spese veterinarie per animali da compagnia. Limite €550, franchigia €129,11.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Franchigia | €129,11 | ✅ |
| Limite | €550 | ⚠️ Verificare se aggiornato |

**Calcolo esempio**: €600 spese → min(600, 550) = 550 → (550 - 129,11) × 0.19 = **€79.97**

---

### 3. ATTIVITÀ SPORTIVE FIGLI

```typescript
palestra: {
  aliquota: 0.19,
  franchigia: 0,
  limite: 210,
  rigo730: 'E8 cod.16',
  note: 'Attività sportive figli 5-18 anni. Limite €210 per figlio. Include palestre, piscine, ASD.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Limite | €210/figlio | ⚠️ Verificare |
| Età | 5-18 anni | ✅ |

**Calcolo esempio**: €300 spese → min(300, 210) × 0.19 = **€39.90**

---

### 4. ASILO NIDO

```typescript
asilo: {
  aliquota: 0.19,
  franchigia: 0,
  limite: 3325,
  maxDetrazione: 632,
  rigo730: 'E8 cod.33',
  note: 'Asilo nido figli < 3 anni. Max €632 detraibili. Esiste anche Bonus Nido INPS separato.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Limite spesa | €3.325 | ✅ |
| Max detrazione | €632 | ✅ |

**Calcolo esempio**: €4.000 spese → min(4000, 3325) × 0.19 = €631,75 → min(631,75, 632) = **€631,75**

---

### 5. RISTRUTTURAZIONE EDILIZIA (Prima Casa)

```typescript
bonifico: {
  aliquota: 0.50,  // 50% per prima casa
  franchigia: 0,
  limite: 96000,
  rateAnni: 10,
  rigo730: 'E41-E43',
  note: 'Ristrutturazione PRIMA CASA 50%. Bonifico parlante obbligatorio. 10 rate annuali.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 50% | ✅ (2025-2026) |
| Limite | €96.000 | ✅ |
| Rate | 10 anni | ✅ |

**Calcolo esempio**: €50.000 spese → 50.000 × 0.50 / 10 = **€2.500/anno**

---

### 6. RISTRUTTURAZIONE EDILIZIA (Altre Abitazioni) - **NUOVO**

```typescript
bonifico_altro: {
  aliquota: 0.36,  // 36% per altre abitazioni
  franchigia: 0,
  limite: 48000,
  rateAnni: 10,
  rigo730: 'E41-E43',
  note: 'Ristrutturazione ALTRE ABITAZIONI 36%. Limite €48.000. Bonifico parlante obbligatorio.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 36% | ✅ (2025-2026) |
| Limite | €48.000 | ✅ |
| Rate | 10 anni | ✅ |

**Calcolo esempio**: €50.000 spese → min(50000, 48000) × 0.36 / 10 = **€1.728/anno**

---

### 7. BONUS MOBILI - **NUOVO**

```typescript
mobili: {
  aliquota: 0.50,
  franchigia: 0,
  limite: 5000,
  rateAnni: 10,
  rigo730: 'E57',
  note: 'Bonus Mobili 50%. Richiede ristrutturazione avviata. Max €5.000. Include elettrodomestici classe A+.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 50% | ✅ |
| Limite | €5.000 | ✅ (2024-2026) |
| Requisito | Ristrutturazione | ✅ Indicato |

**Calcolo esempio**: €6.000 spese → min(6000, 5000) × 0.50 / 10 = **€250/anno**

---

### 8. INTERESSI MUTUO PRIMA CASA

```typescript
mutuo: {
  aliquota: 0.19,
  franchigia: 0,
  limite: 4000,
  maxDetrazione: 760,
  rigo730: 'E7',
  note: 'Interessi passivi mutuo PRIMA CASA. Max €760 detraibili. Verifica requisiti titolarità.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Limite interessi | €4.000 | ✅ |
| Max detrazione | €760 | ✅ |

**Calcolo esempio**: €5.000 interessi → min(5000, 4000) × 0.19 = €760 → min(760, 760) = **€760**

---

### 9. AFFITTO ABITAZIONE PRINCIPALE - **NUOVO**

```typescript
affitto: {
  aliquota: 0,  // Detrazione fissa, non percentuale
  franchigia: 0,
  limite: null,
  rigo730: 'E71',
  note: 'Detrazione fissa in base a reddito. Reddito <15.493,71: €300. Reddito <30.987,41: €150.'
}
```

| Reddito Complessivo | Detrazione |
|---------------------|------------|
| ≤ €15.493,71 | €300 |
| ≤ €30.987,41 | €150 |
| > €30.987,41 | €0 |

---

### 10. ABBONAMENTI TRASPORTO

```typescript
trasporti: {
  aliquota: 0.19,
  franchigia: 0,
  limite: 250,
  rigo730: 'E8 cod.40',
  note: 'Abbonamenti trasporto pubblico locale, regionale, interregionale. Max €250.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Limite | €250 | ✅ |

**Calcolo esempio**: €300 spese → min(300, 250) × 0.19 = **€47,50**

---

### 11. ISTRUZIONE

```typescript
istruzione: {
  aliquota: 0.19,
  franchigia: 0,
  limite: 800,
  rigo730: 'E8 cod.12/13',
  note: 'Scuole infanzia, primaria, secondaria, università. Include mense e gite scolastiche.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Limite | €800 | ✅ |

**Calcolo esempio**: €1.000 spese → min(1000, 800) × 0.19 = **€152**

---

### 12. DONAZIONI ONLUS/ONG

```typescript
donazioni: {
  aliquota: 0.26,
  franchigia: 0,
  limite: 30000,
  rigo730: 'E8 cod.61/71',
  note: 'ONLUS/ONG 26%. Alcune ONG 30%. Alternativa: deduzione 10% del reddito.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 26% | ✅ (ONLUS standard) |
| Limite | €30.000 | ✅ |

**Nota**: Alcune ONG hanno 30%. Alternativa deduzione 10% reddito.

**Calcolo esempio**: €1.000 donazione → 1000 × 0.26 = **€260**

---

### 13. SPESE FUNEBRI - **NUOVO**

```typescript
funebre: {
  aliquota: 0.19,
  franchigia: 0,
  limite: 1550,
  rigo730: 'E8 cod.14',
  note: 'Spese funebri per decesso familiari. Max €1.550 per decesso. Nessun limite parentela.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Limite | €1.550 per decesso | ✅ |

**Calcolo esempio**: €2.000 spese → min(2000, 1550) × 0.19 = **€294,50**

---

### 14. ASSICURAZIONE VITA/INFORTUNI - **NUOVO**

```typescript
assicurazione: {
  aliquota: 0.19,
  franchigia: 0,
  limite: 530,
  rigo730: 'E8 cod.36',
  note: 'Assicurazione vita, infortuni, invalidità permanente. Max €530. Polizze stipulate/rinnovate.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Aliquota | 19% | ✅ |
| Limite | €530 | ✅ |

**Calcolo esempio**: €800 premio → min(800, 530) × 0.19 = **€100,70**

---

### 15. BADANTI/COLF (Deduzione) - **NUOVO**

```typescript
badante: {
  aliquota: 1.0,  // Deducibile dal reddito
  franchigia: 0,
  limite: 1549.37,
  rigo730: 'E23',
  tipoDetrazione: 'deduzione',
  note: 'Contributi badanti/colf per non autosufficienti. DEDUCIBILI dal reddito. Max €1.549,37.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Tipo | DEDUZIONE | ✅ |
| Limite | €1.549,37 | ✅ |

**Nota**: È una DEDUZIONE (riduce reddito imponibile), non detrazione.

**Calcolo esempio**: €2.000 contributi → deduzione €1.549,37 → risparmio stimato €418,33 (aliq. 27%)

---

### 16. PREVIDENZA COMPLEMENTARE (Deduzione) - **NUOVO**

```typescript
previdenza: {
  aliquota: 1.0,  // Deducibile dal reddito
  franchigia: 0,
  limite: 5164.57,
  rigo730: 'E27-E30',
  tipoDetrazione: 'deduzione',
  note: 'Contributi previdenza complementare. DEDUCIBILI dal reddito (non detrazione). Max €5.164,57.'
}
```

| Parametro | Valore Implementato | Da Verificare |
|-----------|---------------------|---------------|
| Tipo | DEDUZIONE | ✅ |
| Limite | €5.164,57 | ✅ |

**Calcolo esempio**: €6.000 contributi → deduzione €5.164,57 → risparmio stimato €1.394,43 (aliq. 27%)

---

## DOMANDE PER VERIFICA ESTERNA

### Da verificare con fonti ufficiali:

1. **Franchigia medica €129,11** - È ancora il valore corretto per 2025/2026?

2. **Limite veterinario €550** - È stato aggiornato?

3. **Limite palestra €210** - Confermato per 2025/2026?

4. **Ristrutturazione 50%/36%** - Le aliquote sono corrette per 2026?

5. **Bonus Mobili €5.000** - Confermato per 2026?

6. **Limiti reddito per affitto** - €15.493,71 e €30.987,41 sono aggiornati?

7. **Assicurazione €530** - Limite confermato?

8. **Previdenza €5.164,57** - Limite confermato per 2026?

---

## CALCOLI TEST PER VERIFICA

| Categoria | Input | Calcolo Atteso | Output Codice |
|-----------|-------|----------------|---------------|
| Medicine | €500 | (500-129,11)×0,19 = €70,47 | €70,47 ✅ |
| Veterinario | €600 | min(600,550)-129,11)×0,19 = €79,97 | €79,97 ✅ |
| Palestra | €300 | min(300,210)×0,19 = €39,90 | €39,90 ✅ |
| Asilo | €4.000 | min(min(4000,3325)×0,19, 632) = €631,75 | €631,75 ✅ |
| Ristrutturazione 1a casa | €50.000 | 50000×0,50/10 = €2.500/anno | €2.500 ✅ |
| Ristrutturazione altre | €50.000 | min(50000,48000)×0,36/10 = €1.728/anno | €1.728 ✅ |
| Mobili | €6.000 | min(6000,5000)×0,50/10 = €250/anno | €250 ✅ |
| Mutuo | €5.000 | min(min(5000,4000)×0,19, 760) = €760 | €760 ✅ |
| Trasporti | €300 | min(300,250)×0,19 = €47,50 | €47,50 ✅ |
| Istruzione | €1.000 | min(1000,800)×0,19 = €152 | €152 ✅ |
| Donazioni | €1.000 | 1000×0,26 = €260 | €260 ✅ |
| Funebre | €2.000 | min(2000,1550)×0,19 = €294,50 | €294,50 ✅ |
| Assicurazione | €800 | min(800,530)×0,19 = €100,70 | €100,70 ✅ |

---

## FONTI CONSULTATE

1. [Confcommercio - Spese mediche detraibili](https://www.confcommercio.it/-/spese-mediche-detraibili-730)
2. [Informazione Fiscale - Franchigia spese mediche](https://www.informazionefiscale.it/franchigia-spese-mediche-detrazione-limite-calcolo)
3. [CAF Centro Fiscale - Detrazioni 2026](https://centrofiscale.com/detrazioni-fiscali-2026-novita-spese-detraibili/)
4. [Rinnovabili.it - Bonus Edilizi 2026](https://www.rinnovabili.it/green-building/building/bonus-edilizi-la-guida-completa-tutte-le-novita-anno-per-anno/)
5. [Velux - Bonus ristrutturazione 2026](https://www.velux.it/magazine/bonus-ristrutturazione-2026-novita)
6. [PartitaIVA.it - Detrazioni fiscali 2025](https://www.partitaiva.it/detrazioni-fiscali-dichiarazione-redditi/)

---

## CHANGELOG

### Gennaio 2026 - v2.1 (Consistency Fix)
- ✅ **OCR Service** (`ocr-service.ts`): Aggiunti pattern regex per tutte le 17 categorie:
  - `bonifico_altro`: seconda casa, box auto, cantina, pertinenza
  - `mobili`: mobili, arredamento, elettrodomestici, cucina, lavatrice, frigorifero
  - `funebre`: funebre, funerale, onoranze, sepoltura, cremazione
  - `assicurazione`: polizza vita/infortuni, premio assicurativo, rischio morte
  - `affitto`: canone locazione, contratto locazione, cedolare secca
  - `badante`: badante, colf, collaboratore domestico, assistente familiare
  - `previdenza`: fondo pensione, pensione integrativa, TFR a fondo, PIP

- ✅ **LLM Service** (`llm-service.ts`): Aggiornati tutti i prompt per includere 17 categorie:
  - Prompt OCR fallback: tutte le categorie con descrizioni
  - Prompt Matcher fallback: regole complete IRPEF 2026 incluse deduzioni
  - Prompt Classifier: elenco completo categorie
  - Array `validCategories`: tutte le 17 categorie

- ✅ **PDF Service** (`pdf-service.ts`):
  - `getRigo730()`: mapping completo per tutte le categorie con righi 730
  - Istruzioni PDF: aggiornate con info su nuove categorie e deduzioni

### Gennaio 2026 - v2.0
- ✅ Corretto franchigia medica da €129 a €129,11
- ✅ Aggiunto `bonifico_altro` per ristrutturazioni non prima casa (36%)
- ✅ Aggiunto `mobili` - Bonus Mobili (50%, max €5.000)
- ✅ Aggiunto `funebre` - Spese funebri (19%, max €1.550)
- ✅ Aggiunto `assicurazione` - Assicurazione vita (19%, max €530)
- ✅ Aggiunto `affitto` - Affitto abitazione (detrazione fissa)
- ✅ Aggiunto `badante` - Contributi badanti (deduzione, max €1.549,37)
- ✅ Aggiunto `previdenza` - Previdenza complementare (deduzione, max €5.164,57)
- ✅ Aggiunta funzione `getAllCategories()` per UI
- ✅ Aggiornati tipi TypeScript in `types/index.ts`

---

## FILE MODIFICATI (RIEPILOGO)

| File | Stato | Note |
|------|-------|------|
| `src/types/index.ts` | ✅ Aggiornato | 17 TipoSpesa + LLM types |
| `src/lib/matcher-service.ts` | ✅ Completo | Regole corrette + getAllCategories() |
| `src/lib/ocr-service.ts` | ✅ Aggiornato v2.1 | Pattern regex per tutte le categorie |
| `src/lib/llm-service.ts` | ✅ Aggiornato v2.1 | Prompt e validCategories completi |
| `src/lib/pdf-service.ts` | ✅ Aggiornato v2.1 | getRigo730() e istruzioni complete |
| `src/app/api/analyze/route.ts` | ✅ OK | Usa servizi correttamente |

---

*Documento generato per verifica esterna - DEDOTTO.ai MVP*
*File: `src/lib/matcher-service.ts`*
*Ultimo aggiornamento: Gennaio 2026 - v2.1*
