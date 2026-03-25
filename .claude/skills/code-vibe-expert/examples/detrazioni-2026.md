# Esempi Detrazioni IRPEF 2026

## Caso 1: Famiglia con Figlio Piccolo (Milano)

**Profilo**: Marco, 35 anni, 1 figlio di 2 anni, ISEE 28.000€

| Spesa | Importo | Detrazione | Risparmio |
|-------|---------|------------|-----------|
| Farmacia annuale | 450€ | 19% su 321€ (dopo franchigia 129€) | 61€ |
| Asilo nido | 3.200€ | 19% su 632€ max | 120€ |
| Bonus figlio | - | ISEE-based | 950€ |
| **TOTALE** | | | **1.131€** |

## Caso 2: Professionista Single (Milano)

**Profilo**: Laura, 42 anni, libera professionista

| Spesa | Importo | Detrazione | Risparmio |
|-------|---------|------------|-----------|
| Spese mediche | 1.200€ | 19% su 1.071€ | 203€ |
| Palestra (no figli) | - | Non applicabile | 0€ |
| Ristrutturazione bagno | 8.000€ | 50% in 10 anni | 400€/anno |
| **TOTALE ANNO 1** | | | **603€** |

## Caso 3: Coppia con 2 Figli (Hinterland)

**Profilo**: Famiglia Rossi, ISEE 35.000€, figli 8 e 14 anni

| Spesa | Importo | Detrazione | Risparmio |
|-------|---------|------------|-----------|
| Farmacia | 380€ | 19% su 251€ | 48€ |
| Palestra figlio 1 | 400€ | 19% su 210€ max | 40€ |
| Palestra figlio 2 | 350€ | 19% su 210€ max | 40€ |
| Bonus figli x2 | - | ISEE-based | 1.900€ |
| **TOTALE** | | | **2.028€** |

## Scontrino Esempio (per OCR test)

```
FARMACIA CENTRALE SRL
Via Roma 123, Milano
P.IVA 12345678901
--------------------------------
DATA: 15/03/2026  ORA: 10:32

TACHIPIRINA 1000MG    €  8.50
MOMENT 200MG          € 12.90
ENTEROGERMINA         € 15.60
--------------------------------
TOTALE               € 37.00
PAGAMENTO: BANCOMAT

CODICE FISCALE: RSSMRC85M15F205X
Grazie e arrivederci!
```

## Pattern OCR da Riconoscere

### Keywords Farmacia
- "FARMACIA", "PARAFARMACIA"
- "P.IVA", "PARTITA IVA"
- "CODICE FISCALE", "C.F."
- "TOTALE", "IMPORTO"
- Nomi farmaci comuni (database)

### Keywords Asilo
- "ASILO NIDO", "SCUOLA MATERNA"
- "RETTA", "QUOTA MENSILE"
- "ANNO EDUCATIVO"

### Keywords Palestra
- "PALESTRA", "CENTRO SPORTIVO", "ASD"
- "ABBONAMENTO", "ISCRIZIONE"
- "CORSO", "ATTIVITA SPORTIVA"
