# Scontrini Test per OCR

## Scontrino Farmacia (Test Case 1)

```
================================
    FARMACIA CENTRALE SRL
    Via Montenapoleone 15
         20121 Milano
      P.IVA 12345678901
================================
DATA: 21/01/2026    ORA: 09:45
SCONTRINO N. 0234

TACHIPIRINA 1000MG      €  8,50
MOMENT 400MG            € 12,90
ENTEROGERMINA 2MLD      € 15,60
VOLTAREN EMULGEL        € 18,00
--------------------------------
SUBTOTALE               € 55,00
IVA 10%                 €  5,50
--------------------------------
TOTALE                  € 60,50

PAGAMENTO: BANCOMAT
CODICE FISCALE CLIENTE:
RSSMRC85M15F205X

    Grazie e arrivederci!
================================
```

**Output Atteso:**
```json
{
  "success": true,
  "tipoSpesa": "medicine",
  "importo": 60.50,
  "data": "2026-01-21",
  "confidence": 85
}
```

---

## Scontrino Palestra (Test Case 2)

```
================================
   A.S.D. FIT MILANO
   Centro Sportivo
   Via Tortona 33, Milano
   C.F. 97123456789
================================

RICEVUTA N. 2026-0089

Cognome: BIANCHI
Nome: GIULIA
C.F.: BNCGLI92D45F205K

ABBONAMENTO ANNUALE
dal 01/02/2026 al 31/01/2027

QUOTA ASSOCIATIVA    €  50,00
ABBONAMENTO PALESTRA € 400,00
--------------------------------
TOTALE PAGATO        € 450,00

Pagamento: Bonifico bancario
Data: 15/01/2026

Firma _______________
================================
```

**Output Atteso:**
```json
{
  "success": true,
  "tipoSpesa": "palestra",
  "importo": 450.00,
  "data": "2026-01-15",
  "confidence": 82
}
```

---

## Ricevuta Asilo Nido (Test Case 3)

```
================================
    ASILO NIDO "ARCOBALENO"
    Via dei Bambini 5
    20143 Milano
    P.IVA 09876543210
================================

RICEVUTA RETTA MENSILE

Alunno: VERDI MATTEO
Nato il: 15/03/2024
Genitore: VERDI MARCO
C.F.: VRDMRC88L12F205Y

MESE DI RIFERIMENTO: GENNAIO 2026

Retta mensile        € 580,00
Pasti               € 120,00
--------------------------------
TOTALE              € 700,00

Pagato il: 05/01/2026
Metodo: Bonifico

CAUSALE: Retta asilo nido
         detraibile ai sensi
         art. 15 TUIR
================================
```

**Output Atteso:**
```json
{
  "success": true,
  "tipoSpesa": "asilo",
  "importo": 700.00,
  "data": "2026-01-05",
  "confidence": 88
}
```

---

## Bonifico Ristrutturazione (Test Case 4)

```
================================
      BANCA POPOLARE
      CONTABILE BONIFICO
================================

Data operazione: 10/01/2026
Data valuta: 12/01/2026

ORDINANTE:
ROSSI LUIGI
IBAN: IT60X0542811101000000123456

BENEFICIARIO:
EDIL COSTRUZIONI SRL
IBAN: IT40L0300203280123456789012
P.IVA: 11223344556

IMPORTO: € 8.500,00

CAUSALE:
Bonifico per ristrutturazione
edilizia art. 16-bis DPR
917/1986. Lavori bagno.
CF ROSSI: RSSLGU75A15F205Z

Numero CRO: 12345678901234567
================================
```

**Output Atteso:**
```json
{
  "success": true,
  "tipoSpesa": "bonifico",
  "importo": 8500.00,
  "data": "2026-01-10",
  "confidence": 90
}
```

---

## Casi di Errore

### Immagine Sfocata (Test Case 5)

```
[testo illeggibile, caratteri confusi]
F4rm@c!a C3ntr@l3
T0t4l3: ???,??
D@t@: ??/??/????
```

**Output Atteso:**
```json
{
  "success": false,
  "tipoSpesa": "altro",
  "importo": null,
  "data": null,
  "confidence": 25,
  "motivoErrore": "Confidenza troppo bassa - immagine probabilmente sfocata",
  "suggerimentoFallback": "Scatta una nuova foto con luce migliore"
}
```

### Scontrino Non Fiscale (Test Case 6)

```
================================
    SUPERMERCATO XYZ
    Scontrino di cortesia
================================
PANE             € 2,50
LATTE            € 1,80
PASTA            € 1,20
--------------------------------
TOTALE           € 5,50
================================
```

**Output Atteso:**
```json
{
  "success": true,
  "tipoSpesa": "altro",
  "importo": 5.50,
  "data": null,
  "confidence": 78,
  "motivoErrore": null,
  "suggerimentoFallback": null
}
```

Note: Spesa alimentare non detraibile, ma OCR funziona.

---

## Metriche Performance Target

| Scenario | Tempo Max | Confidence Min |
|----------|-----------|----------------|
| Scontrino nitido | 2 sec | 80% |
| Scontrino medio | 3 sec | 60% |
| Scontrino difficile | 5 sec | 40% |
| Mobile 4G | 4 sec | 70% |
| PWA Offline | 3 sec | 75% |
