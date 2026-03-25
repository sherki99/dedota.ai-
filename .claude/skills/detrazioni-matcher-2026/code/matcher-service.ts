/**
 * Detrazioni Matcher Service - DEDOTTO.ai
 * Calcolo detrazioni IRPEF 2026 aggiornato
 */

// ============================================
// TYPES
// ============================================

export type TipoSpesa =
  | 'medicine'
  | 'medico'
  | 'palestra'
  | 'asilo'
  | 'bonifico'
  | 'ristrutturazione'
  | 'veterinario'
  | 'trasporti'
  | 'universita'
  | 'mutuo'
  | 'assicurazione'
  | 'altro';

export interface OCRInput {
  success: boolean;
  tipoSpesa: TipoSpesa;
  importo: number;
  data: string | null;
  testoEstratto?: string;
  confidence?: number;
}

export interface ManualInput {
  tipoSpesa: string;
  importo: number;
  data?: string;
  isee?: number;
  numeroFigli?: number;
  note?: string;
}

export interface DetrazioneResult {
  detrazione: string;
  importoSpeso: number;
  recuperabile: number;
  aliquotaApplicata: number;
  franchigiaApplicata: number;
  limiteApplicato?: number;
  motivo: string;
  flagVerifica: boolean;
  motivoFlag?: string;
  note: string;
}

export interface MatcherOutput {
  detrazioni: DetrazioneResult[];
  totaleRecuperabile: number;
  disclaimer: string;
}

// ============================================
// CONSTANTS - IRPEF 2026
// ============================================

const DETRAZIONI_CONFIG = {
  medicine: {
    aliquota: 0.19,
    franchigia: 129,
    limite: null,
    descrizione: 'Spese sanitarie / Medicine',
  },
  palestra: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 210, // per figlio
    descrizione: 'Sport figli 5-18 anni',
  },
  asilo: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 3325,
    maxDetrazione: 632,
    descrizione: 'Asilo nido',
  },
  ristrutturazione: {
    aliquota: 0.50,
    franchigia: 0,
    limite: 96000,
    anniRipartizione: 10,
    descrizione: 'Bonus ristrutturazione casa',
  },
  veterinario: {
    aliquota: 0.19,
    franchigia: 129,
    limite: 550,
    descrizione: 'Spese veterinarie',
  },
  trasporti: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 250,
    descrizione: 'Abbonamenti trasporto pubblico',
  },
  mutuo: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 4000,
    descrizione: 'Interessi mutuo prima casa',
  },
  assicurazione: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 530,
    descrizione: 'Assicurazione vita/infortuni',
  },
} as const;

const BONUS_FIGLI_2026 = [
  { iseeMax: 17090, importo: 1220 },
  { iseeMax: 25000, importo: 1100 },
  { iseeMax: 40000, importo: 950 },
  { iseeMax: Infinity, importo: 850 },
];

// ============================================
// UTILITY FUNCTIONS
// ============================================

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function normalizzaTipoSpesa(tipo: string): TipoSpesa {
  const lower = tipo.toLowerCase();

  if (/medicine|farmacia|medicinale|sanitari|medic/.test(lower)) return 'medicine';
  if (/palestra|sport|asd|fitness/.test(lower)) return 'palestra';
  if (/asilo|nido|materna/.test(lower)) return 'asilo';
  if (/bonifico|ristruttur|bonus.*casa/.test(lower)) return 'ristrutturazione';
  if (/veterinar|animale|pet/.test(lower)) return 'veterinario';
  if (/trasport|bus|metro|abbonamento/.test(lower)) return 'trasporti';
  if (/mutuo|interesse/.test(lower)) return 'mutuo';
  if (/assicuraz|polizza|vita/.test(lower)) return 'assicurazione';

  return 'altro';
}

function isAnnoCorrente(data: string | null | undefined): boolean {
  if (!data) return true; // Assume corrente se non specificato
  const anno = parseInt(data.substring(0, 4));
  return anno === 2026;
}

// ============================================
// CALCOLO DETRAZIONI
// ============================================

function calcMedicine(importo: number): DetrazioneResult {
  const { aliquota, franchigia } = DETRAZIONI_CONFIG.medicine;
  const baseImponibile = Math.max(0, importo - franchigia);
  const recuperabile = round2(baseImponibile * aliquota);

  return {
    detrazione: 'medicine',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: aliquota,
    franchigiaApplicata: franchigia,
    motivo: recuperabile > 0
      ? `19% su ${baseImponibile.toFixed(2)}€ (importo ${importo}€ - franchigia ${franchigia}€)`
      : `Importo ${importo}€ sotto franchigia annua ${franchigia}€ - recuperabile 0€`,
    flagVerifica: false,
    note: 'Franchigia cumulativa annua: somma tutte le spese mediche 2026. Pagamento tracciabile obbligatorio.',
  };
}

function calcPalestra(importo: number): DetrazioneResult {
  const { aliquota, franchigia, limite } = DETRAZIONI_CONFIG.palestra;
  const baseImponibile = Math.min(importo, limite!);
  const recuperabile = round2(baseImponibile * aliquota);

  return {
    detrazione: 'palestra',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: aliquota,
    franchigiaApplicata: franchigia,
    limiteApplicato: limite!,
    motivo: importo > limite!
      ? `19% su limite ${limite}€ (speso ${importo}€, eccedenza ${importo - limite!}€ non detraibile)`
      : `19% su ${importo}€ intero importo`,
    flagVerifica: false,
    note: 'Per figlio 5-18 anni. Limite 210€ per figlio. Conservare ricevuta ASD/SSD.',
  };
}

function calcAsilo(importo: number): DetrazioneResult {
  const { aliquota, franchigia, limite, maxDetrazione } = DETRAZIONI_CONFIG.asilo;
  const baseImponibile = Math.min(importo, limite!);
  const recuperabile = Math.min(round2(baseImponibile * aliquota), maxDetrazione!);

  return {
    detrazione: 'asilo',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: aliquota,
    franchigiaApplicata: franchigia,
    limiteApplicato: limite!,
    motivo: `19% su ${baseImponibile}€ = ${round2(baseImponibile * aliquota)}€ (max detraibile ${maxDetrazione}€)`,
    flagVerifica: false,
    note: 'Per figlio < 3 anni. ISEE < 25.000€ per importo massimo. Conservare ricevute rette.',
  };
}

function calcRistrutturazione(importo: number): DetrazioneResult {
  const { aliquota, franchigia, limite, anniRipartizione } = DETRAZIONI_CONFIG.ristrutturazione;
  const baseImponibile = Math.min(importo, limite!);
  const recuperabileTotale = round2(baseImponibile * aliquota);
  const recuperabileAnnuo = round2(recuperabileTotale / anniRipartizione!);

  return {
    detrazione: 'ristrutturazione',
    importoSpeso: importo,
    recuperabile: recuperabileAnnuo,
    aliquotaApplicata: aliquota,
    franchigiaApplicata: franchigia,
    limiteApplicato: limite!,
    motivo: `50% di ${baseImponibile}€ = ${recuperabileTotale}€ ripartiti in ${anniRipartizione} anni = ${recuperabileAnnuo}€/anno`,
    flagVerifica: importo > 10000,
    motivoFlag: importo > 10000 ? 'Importo elevato: verificare documentazione completa (bonifico parlante, CILA/SCIA, fatture)' : undefined,
    note: 'Richiede bonifico parlante con causale art. 16-bis DPR 917/86. Limite 96.000€ per unita immobiliare.',
  };
}

function calcVeterinario(importo: number): DetrazioneResult {
  const { aliquota, franchigia, limite } = DETRAZIONI_CONFIG.veterinario;
  const importoLimitato = Math.min(importo, limite!);
  const baseImponibile = Math.max(0, importoLimitato - franchigia);
  const recuperabile = round2(baseImponibile * aliquota);

  return {
    detrazione: 'veterinario',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: aliquota,
    franchigiaApplicata: franchigia,
    limiteApplicato: limite!,
    motivo: recuperabile > 0
      ? `19% su ${baseImponibile}€ (limite ${limite}€, franchigia ${franchigia}€)`
      : `Importo sotto franchigia ${franchigia}€`,
    flagVerifica: false,
    note: 'Spese veterinarie per animali domestici. Franchigia cumulativa annua.',
  };
}

function calcTrasporti(importo: number): DetrazioneResult {
  const { aliquota, franchigia, limite } = DETRAZIONI_CONFIG.trasporti;
  const baseImponibile = Math.min(importo, limite!);
  const recuperabile = round2(baseImponibile * aliquota);

  return {
    detrazione: 'trasporti',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: aliquota,
    franchigiaApplicata: franchigia,
    limiteApplicato: limite!,
    motivo: `19% su ${baseImponibile}€ (limite annuo ${limite}€)`,
    flagVerifica: false,
    note: 'Abbonamenti trasporto pubblico locale/regionale/interregionale.',
  };
}

function calcAltro(importo: number, tipoOriginale: string): DetrazioneResult {
  return {
    detrazione: 'altro',
    importoSpeso: importo,
    recuperabile: 0,
    aliquotaApplicata: 0,
    franchigiaApplicata: 0,
    motivo: `Categoria "${tipoOriginale}" non classificata automaticamente`,
    flagVerifica: true,
    motivoFlag: 'Verifica manuale CAF consigliata - potrebbe essere detraibile con documentazione corretta',
    note: 'Consultare commercialista per verificare detraibilita e aliquota applicabile.',
  };
}

// ============================================
// MAIN MATCHER FUNCTION
// ============================================

export function matchDetrazione(
  input: OCRInput | ManualInput
): DetrazioneResult {
  const tipoInput = 'tipoSpesa' in input ? input.tipoSpesa : input.tipoSpesa;
  const tipo = normalizzaTipoSpesa(String(tipoInput));
  const importo = input.importo;
  const data = 'data' in input ? input.data : undefined;

  // Check anno fiscale
  if (!isAnnoCorrente(data)) {
    const result = calcAltro(importo, String(tipoInput));
    result.flagVerifica = true;
    result.motivoFlag = `Data ${data} fuori anno fiscale 2026 - regole diverse potrebbero applicarsi`;
    return result;
  }

  switch (tipo) {
    case 'medicine':
    case 'medico':
      return calcMedicine(importo);

    case 'palestra':
      return calcPalestra(importo);

    case 'asilo':
      return calcAsilo(importo);

    case 'ristrutturazione':
    case 'bonifico':
      return calcRistrutturazione(importo);

    case 'veterinario':
      return calcVeterinario(importo);

    case 'trasporti':
      return calcTrasporti(importo);

    default:
      return calcAltro(importo, String(tipoInput));
  }
}

export function matchMultipleDetrazioni(
  inputs: (OCRInput | ManualInput)[]
): MatcherOutput {
  const detrazioni = inputs.map(matchDetrazione);
  const totaleRecuperabile = round2(
    detrazioni.reduce((sum, d) => sum + d.recuperabile, 0)
  );

  return {
    detrazioni,
    totaleRecuperabile,
    disclaimer: 'Calcoli indicativi IRPEF 2026 - verifica sempre con CAF o commercialista. Non sostituisce dichiarazione ufficiale.',
  };
}

// ============================================
// BONUS FIGLI CALCULATOR
// ============================================

export function calcBonusFigli(isee: number, numeroFigli: number = 1): DetrazioneResult {
  const fascia = BONUS_FIGLI_2026.find(f => isee <= f.iseeMax);
  const importoBase = fascia?.importo ?? 850;
  const maggiorazione2026 = 145; // Novita 2026
  const importoTotale = (importoBase + maggiorazione2026) * numeroFigli;

  return {
    detrazione: 'bonus_figli',
    importoSpeso: 0,
    recuperabile: importoTotale,
    aliquotaApplicata: 1,
    franchigiaApplicata: 0,
    motivo: `Assegno Unico 2026: ${importoBase}€ base + ${maggiorazione2026}€ maggiorazione x ${numeroFigli} figli`,
    flagVerifica: false,
    note: `ISEE ${isee}€ - fascia ${importoBase}€/figlio. Maggiorazione 2026 inclusa.`,
  };
}

// ============================================
// EXPORTS
// ============================================

export default {
  matchDetrazione,
  matchMultipleDetrazioni,
  calcBonusFigli,
  normalizzaTipoSpesa,
};
