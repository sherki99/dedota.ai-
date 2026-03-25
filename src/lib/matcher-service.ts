// ============================================
// Matcher Service - DEDOTTO.ai
// IRPEF 2025/2026 Detrazioni Calculator
// Aggiornato Gennaio 2026
// ============================================

import type { Detrazione, TipoSpesa } from '@/types';

// ============================================
// TYPES
// ============================================

interface IRPEFRule {
  aliquota: number;
  franchigia: number;
  limite: number | null;
  rigo730: string;
  note: string;
  maxDetrazione?: number;
  rateAnni?: number;
  tipoDetrazione?: 'detrazione' | 'deduzione'; // deduzione = dal reddito
}

// ============================================
// IRPEF 2025/2026 RULES - AGGIORNATE
// Fonti: Agenzia Entrate, Legge di Bilancio 2026
// ============================================

const IRPEF_RULES: Record<TipoSpesa, IRPEFRule> = {
  // ==========================================
  // SPESE SANITARIE
  // ==========================================
  medicine: {
    aliquota: 0.19,
    franchigia: 129.11, // CORRETTO: era 129
    limite: null,
    rigo730: 'E1-E5',
    note: 'Franchigia €129,11 cumulativa annua. Tracciabilità obbligatoria (esclusi farmaci).',
  },
  medico: {
    aliquota: 0.19,
    franchigia: 129.11, // CORRETTO: era 129
    limite: null,
    rigo730: 'E1-E5',
    note: 'Spese sanitarie - stessa franchigia €129,11. Pagamento tracciabile obbligatorio.',
  },
  veterinario: {
    aliquota: 0.19,
    franchigia: 129.11, // CORRETTO: era 129
    limite: 550,
    rigo730: 'E8 cod.29',
    note: 'Spese veterinarie per animali da compagnia. Limite €550, franchigia €129,11.',
  },

  // ==========================================
  // FAMIGLIA E FIGLI
  // ==========================================
  palestra: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 210,
    rigo730: 'E8 cod.16',
    note: 'Attività sportive figli 5-18 anni. Limite €210 per figlio. Include palestre, piscine, ASD.',
  },
  asilo: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 3325,
    maxDetrazione: 632,
    rigo730: 'E8 cod.33',
    note: 'Asilo nido figli < 3 anni. Max €632 detraibili. Esiste anche Bonus Nido INPS separato.',
  },
  istruzione: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 800,
    rigo730: 'E8 cod.12/13',
    note: 'Scuole infanzia, primaria, secondaria, università. Include mense e gite scolastiche.',
  },

  // ==========================================
  // CASA E RISTRUTTURAZIONE
  // ==========================================
  bonifico: {
    // Prima casa - 50%
    aliquota: 0.50,
    franchigia: 0,
    limite: 96000,
    rateAnni: 10,
    rigo730: 'E41-E43',
    note: 'Ristrutturazione PRIMA CASA 50%. Bonifico parlante obbligatorio. 10 rate annuali.',
  },
  bonifico_altro: {
    // Altre abitazioni - 36%
    aliquota: 0.36,
    franchigia: 0,
    limite: 48000,
    rateAnni: 10,
    rigo730: 'E41-E43',
    note: 'Ristrutturazione ALTRE ABITAZIONI 36%. Limite €48.000. Bonifico parlante obbligatorio.',
  },
  mobili: {
    // NUOVO: Bonus Mobili
    aliquota: 0.50,
    franchigia: 0,
    limite: 5000,
    rateAnni: 10,
    rigo730: 'E57',
    note: 'Bonus Mobili 50%. Richiede ristrutturazione avviata. Max €5.000. Include elettrodomestici classe A+.',
  },
  mutuo: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 4000,
    maxDetrazione: 760,
    rigo730: 'E7',
    note: 'Interessi passivi mutuo PRIMA CASA. Max €760 detraibili. Verifica requisiti titolarità.',
  },
  affitto: {
    // NUOVO: Affitto abitazione principale
    aliquota: 0, // Detrazione fissa, non percentuale
    franchigia: 0,
    limite: null,
    rigo730: 'E71',
    note: 'Detrazione fissa in base a reddito. Reddito <15.493,71: €300. Reddito <30.987,41: €150.',
  },

  // ==========================================
  // TRASPORTI
  // ==========================================
  trasporti: {
    aliquota: 0.19,
    franchigia: 0,
    limite: 250,
    rigo730: 'E8 cod.40',
    note: 'Abbonamenti trasporto pubblico locale, regionale, interregionale. Max €250.',
  },

  // ==========================================
  // DONAZIONI E LIBERALITÀ
  // ==========================================
  donazioni: {
    aliquota: 0.26,
    franchigia: 0,
    limite: 30000,
    rigo730: 'E8 cod.61/71',
    note: 'ONLUS/ONG 26%. Alcune ONG 30%. Alternativa: deduzione 10% del reddito.',
  },

  // ==========================================
  // ASSICURAZIONI E PREVIDENZA
  // ==========================================
  assicurazione: {
    // NUOVO: Assicurazione vita/infortuni
    aliquota: 0.19,
    franchigia: 0,
    limite: 530,
    rigo730: 'E8 cod.36',
    note: 'Assicurazione vita, infortuni, invalidità permanente. Max €530. Polizze stipulate/rinnovate.',
  },
  previdenza: {
    // NUOVO: Previdenza complementare (DEDUZIONE)
    aliquota: 1.0, // 100% deducibile dal reddito
    franchigia: 0,
    limite: 5164.57,
    rigo730: 'E27-E30',
    tipoDetrazione: 'deduzione',
    note: 'Contributi previdenza complementare. DEDUCIBILI dal reddito (non detrazione). Max €5.164,57.',
  },

  // ==========================================
  // SPESE FUNEBRI
  // ==========================================
  funebre: {
    // NUOVO: Spese funebri
    aliquota: 0.19,
    franchigia: 0,
    limite: 1550,
    rigo730: 'E8 cod.14',
    note: 'Spese funebri per decesso familiari. Max €1.550 per decesso. Nessun limite parentela.',
  },

  // ==========================================
  // ASSISTENZA PERSONALE
  // ==========================================
  badante: {
    // NUOVO: Badanti/colf (DEDUZIONE)
    aliquota: 1.0, // Deducibile dal reddito
    franchigia: 0,
    limite: 1549.37,
    rigo730: 'E23',
    tipoDetrazione: 'deduzione',
    note: 'Contributi badanti/colf per non autosufficienti. DEDUCIBILI dal reddito. Max €1.549,37.',
  },

  // ==========================================
  // ALTRO
  // ==========================================
  altro: {
    aliquota: 0,
    franchigia: 0,
    limite: null,
    rigo730: 'Verificare',
    note: 'Categoria non riconosciuta - verifica CAF consigliata per corretta classificazione.',
  },
};

// ============================================
// MAIN MATCHER FUNCTION
// ============================================

export function matchDetrazione(input: {
  tipoSpesa: TipoSpesa;
  importo: number;
  data?: string | null;
  testoOriginale?: string;
  isPrimaCasa?: boolean; // Per distinguere ristrutturazioni
  redditoAnnuo?: number; // Per detrazioni affitto
}): Detrazione {
  const { tipoSpesa, importo, isPrimaCasa = true, redditoAnnuo } = input;

  console.log(`[MATCHER] Processing: ${tipoSpesa}, €${importo}`);

  // Validation: reject negative or zero amounts
  if (importo <= 0) {
    console.log(`[MATCHER] Invalid importo: ${importo} - must be positive`);
    return {
      detrazione: tipoSpesa,
      importoSpeso: 0,
      recuperabile: 0,
      aliquotaApplicata: 0,
      franchigiaApplicata: 0,
      motivo: 'Importo non valido (deve essere positivo)',
      flagVerifica: true,
      motivoFlag: 'Importo ≤ 0',
      note: 'Verifica l\'importo inserito',
    };
  }

  // Get rules for this tipo spesa
  const rules = IRPEF_RULES[tipoSpesa] || IRPEF_RULES.altro;

  // Calculate based on tipo
  switch (tipoSpesa) {
    case 'medicine':
    case 'medico':
      return calcMedicine(importo, rules);

    case 'palestra':
      return calcPalestra(importo, rules);

    case 'asilo':
      return calcAsilo(importo, rules);

    case 'bonifico':
      return calcRistrutturazione(importo, rules, true);

    case 'bonifico_altro':
      return calcRistrutturazione(importo, rules, false);

    case 'mobili':
      return calcMobili(importo, rules);

    case 'veterinario':
      return calcVeterinario(importo, rules);

    case 'trasporti':
      return calcTrasporti(importo, rules);

    case 'istruzione':
      return calcIstruzione(importo, rules);

    case 'donazioni':
      return calcDonazioni(importo, rules);

    case 'mutuo':
      return calcMutuo(importo, rules);

    case 'funebre':
      return calcFunebre(importo, rules);

    case 'assicurazione':
      return calcAssicurazione(importo, rules);

    case 'affitto':
      return calcAffitto(importo, rules, redditoAnnuo);

    case 'badante':
      return calcBadante(importo, rules);

    case 'previdenza':
      return calcPrevidenza(importo, rules);

    default:
      return calcAltro(importo, tipoSpesa);
  }
}

// ============================================
// CALCULATION FUNCTIONS
// ============================================

function calcMedicine(importo: number, rules: IRPEFRule): Detrazione {
  const baseImponibile = Math.max(0, importo - rules.franchigia);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;

  return {
    detrazione: 'Spese mediche/sanitarie',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    motivo: recuperabile > 0
      ? `19% su €${baseImponibile.toFixed(2)} (dopo franchigia €129,11)`
      : `Importo €${importo} sotto franchigia annua €129,11`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcPalestra(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 210;
  const baseImponibile = Math.min(importo, limite);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;
  const limiteRaggiunto = importo > limite;

  return {
    detrazione: 'Attività sportive figli',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: limiteRaggiunto
      ? `19% su limite €210 (speso €${importo}, eccedenza non detraibile)`
      : `19% su €${importo}`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcAsilo(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 3325;
  const maxDetrazione = rules.maxDetrazione || 632;
  const baseImponibile = Math.min(importo, limite);
  const calcolato = Math.round(baseImponibile * rules.aliquota * 100) / 100;
  const recuperabile = Math.min(calcolato, maxDetrazione);

  return {
    detrazione: 'Asilo nido',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `19% su €${baseImponibile} (max €632 detraibili)`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcRistrutturazione(importo: number, rules: IRPEFRule, isPrimaCasa: boolean): Detrazione {
  const limite = rules.limite || (isPrimaCasa ? 96000 : 48000);
  const rateAnni = rules.rateAnni || 10;
  const baseImponibile = Math.min(importo, limite);
  const recuperabileTotale = baseImponibile * rules.aliquota;
  const recuperabileAnnuo = Math.round((recuperabileTotale / rateAnni) * 100) / 100;

  const aliquotaPerc = isPrimaCasa ? '50%' : '36%';
  const tipoImmobile = isPrimaCasa ? 'prima casa' : 'altre abitazioni';

  return {
    detrazione: `Ristrutturazione ${tipoImmobile}`,
    importoSpeso: importo,
    recuperabile: recuperabileAnnuo,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `${aliquotaPerc} in 10 rate: €${recuperabileAnnuo}/anno (totale €${recuperabileTotale.toFixed(2)})`,
    flagVerifica: importo > 10000,
    motivoFlag: importo > 10000 ? 'Importo elevato - verificare documentazione e bonifico parlante' : undefined,
    note: rules.note,
  };
}

function calcMobili(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 5000;
  const rateAnni = rules.rateAnni || 10;
  const baseImponibile = Math.min(importo, limite);
  const recuperabileTotale = baseImponibile * rules.aliquota;
  const recuperabileAnnuo = Math.round((recuperabileTotale / rateAnni) * 100) / 100;

  return {
    detrazione: 'Bonus Mobili',
    importoSpeso: importo,
    recuperabile: recuperabileAnnuo,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `50% in 10 rate: €${recuperabileAnnuo}/anno (totale €${recuperabileTotale.toFixed(2)})`,
    flagVerifica: true,
    motivoFlag: 'Richiede lavori di ristrutturazione avviati - verificare requisito',
    note: rules.note,
  };
}

function calcVeterinario(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 550;
  const importoLimitato = Math.min(importo, limite);
  const baseImponibile = Math.max(0, importoLimitato - rules.franchigia);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;

  return {
    detrazione: 'Spese veterinarie',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: recuperabile > 0
      ? `19% su €${baseImponibile.toFixed(2)} (dopo franchigia €129,11, limite €550)`
      : `Importo sotto franchigia €129,11`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcTrasporti(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 250;
  const baseImponibile = Math.min(importo, limite);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;

  return {
    detrazione: 'Abbonamenti trasporto',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `19% su €${baseImponibile} (limite €250)`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcIstruzione(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 800;
  const baseImponibile = Math.min(importo, limite);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;
  const limiteRaggiunto = importo > limite;

  return {
    detrazione: 'Spese istruzione',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: limiteRaggiunto
      ? `19% su limite €${limite} (speso €${importo}, eccedenza non detraibile)`
      : `19% su €${importo}`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcDonazioni(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 30000;
  const baseImponibile = Math.min(importo, limite);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;

  return {
    detrazione: 'Donazioni ONLUS/ONG',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `26% su €${baseImponibile} - conservare ricevuta donazione`,
    flagVerifica: importo > 1000,
    motivoFlag: importo > 1000 ? 'Donazione elevata - conservare documentazione completa' : undefined,
    note: rules.note,
  };
}

function calcMutuo(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 4000;
  const maxDetrazione = rules.maxDetrazione || 760;
  const baseImponibile = Math.min(importo, limite);
  const calcolato = Math.round(baseImponibile * rules.aliquota * 100) / 100;
  const recuperabile = Math.min(calcolato, maxDetrazione);

  return {
    detrazione: 'Interessi mutuo prima casa',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `19% su €${baseImponibile} (max €${maxDetrazione} detraibili)`,
    flagVerifica: true,
    motivoFlag: 'Verificare requisiti prima casa e titolarità mutuo',
    note: rules.note,
  };
}

// ============================================
// NUOVE FUNZIONI DI CALCOLO
// ============================================

function calcFunebre(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 1550;
  const baseImponibile = Math.min(importo, limite);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;

  return {
    detrazione: 'Spese funebri',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `19% su €${baseImponibile} (limite €1.550 per decesso)`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcAssicurazione(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 530;
  const baseImponibile = Math.min(importo, limite);
  const recuperabile = Math.round(baseImponibile * rules.aliquota * 100) / 100;

  return {
    detrazione: 'Assicurazione vita/infortuni',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: rules.aliquota,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `19% su €${baseImponibile} (limite €530)`,
    flagVerifica: false,
    note: rules.note,
  };
}

function calcAffitto(importo: number, rules: IRPEFRule, redditoAnnuo?: number): Detrazione {
  let recuperabile = 0;
  let motivo = '';

  if (!redditoAnnuo) {
    recuperabile = 150;
    motivo = 'Detrazione stimata €150 (reddito non specificato). Verifica fascia reddito.';
  } else if (redditoAnnuo <= 15493.71) {
    recuperabile = 300;
    motivo = `Detrazione fissa €300 (reddito ≤ €15.493,71)`;
  } else if (redditoAnnuo <= 30987.41) {
    recuperabile = 150;
    motivo = `Detrazione fissa €150 (reddito ≤ €30.987,41)`;
  } else {
    recuperabile = 0;
    motivo = 'Reddito oltre €30.987,41 - nessuna detrazione affitto';
  }

  return {
    detrazione: 'Affitto abitazione principale',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: 0, // Non è percentuale
    franchigiaApplicata: rules.franchigia,
    motivo,
    flagVerifica: true,
    motivoFlag: 'Verificare contratto registrato e requisiti abitazione principale',
    note: rules.note,
  };
}

function calcBadante(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 1549.37;
  const baseImponibile = Math.min(importo, limite);
  // È una DEDUZIONE, non detrazione - riduce il reddito imponibile
  // Il risparmio effettivo dipende dall'aliquota marginale (stimiamo 27%)
  const aliquotaMarginaleStimata = 0.27;
  const recuperabile = Math.round(baseImponibile * aliquotaMarginaleStimata * 100) / 100;

  return {
    detrazione: 'Contributi badanti/colf (deduzione)',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: aliquotaMarginaleStimata,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `DEDUZIONE €${baseImponibile} dal reddito. Risparmio stimato €${recuperabile} (aliq. 27%)`,
    flagVerifica: true,
    motivoFlag: 'È una DEDUZIONE dal reddito, non detrazione. Risparmio dipende da aliquota IRPEF.',
    note: rules.note,
  };
}

function calcPrevidenza(importo: number, rules: IRPEFRule): Detrazione {
  const limite = rules.limite || 5164.57;
  const baseImponibile = Math.min(importo, limite);
  // È una DEDUZIONE - risparmio dipende dall'aliquota marginale
  const aliquotaMarginaleStimata = 0.27;
  const recuperabile = Math.round(baseImponibile * aliquotaMarginaleStimata * 100) / 100;

  return {
    detrazione: 'Previdenza complementare (deduzione)',
    importoSpeso: importo,
    recuperabile,
    aliquotaApplicata: aliquotaMarginaleStimata,
    franchigiaApplicata: rules.franchigia,
    limiteApplicato: limite,
    motivo: `DEDUZIONE €${baseImponibile} dal reddito. Risparmio stimato €${recuperabile} (aliq. 27%)`,
    flagVerifica: true,
    motivoFlag: 'È una DEDUZIONE dal reddito. Risparmio effettivo dipende da aliquota IRPEF personale.',
    note: rules.note,
  };
}

function calcAltro(importo: number, tipoSpesa: string): Detrazione {
  return {
    detrazione: tipoSpesa || 'Altro',
    importoSpeso: importo,
    recuperabile: 0,
    aliquotaApplicata: 0,
    franchigiaApplicata: 0,
    motivo: 'Categoria non riconosciuta automaticamente',
    flagVerifica: true,
    motivoFlag: 'Verifica manuale CAF - tipo spesa non classificato',
    note: 'Potrebbe essere detraibile - consultare commercialista o CAF',
  };
}

// ============================================
// BATCH PROCESSING
// ============================================

export function matchMultipleDetrazioni(
  inputs: Array<{
    tipoSpesa: TipoSpesa;
    importo: number;
    data?: string | null;
    isPrimaCasa?: boolean;
    redditoAnnuo?: number;
  }>
): { detrazioni: Detrazione[]; totaleRecuperabile: number } {
  const detrazioni = inputs.map((input) => matchDetrazione(input));
  const totaleRecuperabile = detrazioni.reduce((sum, d) => sum + d.recuperabile, 0);

  return {
    detrazioni,
    totaleRecuperabile: Math.round(totaleRecuperabile * 100) / 100,
  };
}

// ============================================
// VALIDATION
// ============================================

export function validateAnnoFiscale(data: string | null): {
  valid: boolean;
  warning?: string;
} {
  if (!data) {
    return { valid: true };
  }

  const year = parseInt(data.split('-')[0]);
  const currentYear = new Date().getFullYear();

  if (year < currentYear - 1) {
    return {
      valid: true,
      warning: `Spesa anno ${year} - regole potrebbero essere diverse`,
    };
  }

  if (year > currentYear) {
    return {
      valid: false,
      warning: `Data futura non valida`,
    };
  }

  return { valid: true };
}

// ============================================
// HELPER: Get all categories for UI
// ============================================

export function getAllCategories(): Array<{
  id: TipoSpesa;
  nome: string;
  aliquota: string;
  limite: string;
  rigo730: string;
}> {
  return [
    { id: 'medicine', nome: 'Spese mediche/farmaci', aliquota: '19%', limite: 'Nessuno (franchigia €129,11)', rigo730: 'E1-E5' },
    { id: 'medico', nome: 'Visite mediche', aliquota: '19%', limite: 'Nessuno (franchigia €129,11)', rigo730: 'E1-E5' },
    { id: 'veterinario', nome: 'Spese veterinarie', aliquota: '19%', limite: '€550', rigo730: 'E8 cod.29' },
    { id: 'palestra', nome: 'Sport figli (5-18 anni)', aliquota: '19%', limite: '€210/figlio', rigo730: 'E8 cod.16' },
    { id: 'asilo', nome: 'Asilo nido', aliquota: '19%', limite: 'Max €632', rigo730: 'E8 cod.33' },
    { id: 'istruzione', nome: 'Istruzione', aliquota: '19%', limite: '€800', rigo730: 'E8 cod.12/13' },
    { id: 'bonifico', nome: 'Ristrutturazione (prima casa)', aliquota: '50%', limite: '€96.000 in 10 anni', rigo730: 'E41-E43' },
    { id: 'bonifico_altro', nome: 'Ristrutturazione (altre case)', aliquota: '36%', limite: '€48.000 in 10 anni', rigo730: 'E41-E43' },
    { id: 'mobili', nome: 'Bonus Mobili', aliquota: '50%', limite: '€5.000 in 10 anni', rigo730: 'E57' },
    { id: 'mutuo', nome: 'Interessi mutuo', aliquota: '19%', limite: 'Max €760', rigo730: 'E7' },
    { id: 'affitto', nome: 'Affitto abitazione', aliquota: 'Fisso', limite: '€150-€300', rigo730: 'E71' },
    { id: 'trasporti', nome: 'Abbonamenti trasporto', aliquota: '19%', limite: '€250', rigo730: 'E8 cod.40' },
    { id: 'donazioni', nome: 'Donazioni ONLUS', aliquota: '26%', limite: '€30.000', rigo730: 'E8 cod.61/71' },
    { id: 'funebre', nome: 'Spese funebri', aliquota: '19%', limite: '€1.550', rigo730: 'E8 cod.14' },
    { id: 'assicurazione', nome: 'Assicurazione vita', aliquota: '19%', limite: '€530', rigo730: 'E8 cod.36' },
    { id: 'badante', nome: 'Badanti/colf', aliquota: 'Deduzione', limite: '€1.549,37', rigo730: 'E23' },
    { id: 'previdenza', nome: 'Previdenza complementare', aliquota: 'Deduzione', limite: '€5.164,57', rigo730: 'E27-E30' },
    { id: 'altro', nome: 'Altro (da verificare)', aliquota: '-', limite: '-', rigo730: 'Verificare CAF' },
  ];
}
