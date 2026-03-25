// ============================================
// Devils Advocate - DEDOTTO.ai
// Risk Analysis & Warning System
// ============================================

import type { Detrazione, Warning, TipoWarning, SeveritaWarning } from '@/types';

// Re-export types for convenience
export type { Warning, TipoWarning, SeveritaWarning };

export interface UserInfo {
  redditoAnnuo?: number;
  irpefLordo?: number;
  haDocumentiBonifico?: boolean;
}

// ============================================
// CONFIGURATION
// ============================================

const CONFIG = {
  // Soglie reddito per detrazioni specifiche
  soglieBonusFigli: 95000,
  sogliaAffittoGiovani: 15493.71,

  // Soglie per importi anomali
  sogliaImportoMedicine: 5000,
  sogliaImportoSingolo: 10000,

  // Soglie per raccomandazione CAF
  sogliaTotaleCAF: 2000,
  sogliaWarningsCAF: 3,

  // Tolleranza per duplicati (10%)
  tolleranzaDuplicato: 0.10,

  // Stima IRPEF se non fornito (23% di reddito medio italiano ~25k)
  stimaIrpefDefault: 5750,
};

// Detrazioni che richiedono verifiche reddito
const DETRAZIONI_LIMITE_REDDITO = [
  'bonus_figli',
  'affitto_giovani',
  'affitto',
];

// Categorie per rilevamento duplicati
const CATEGORIE_DUPLICABILI = [
  'medicine',
  'medico',
  'veterinario',
  'palestra',
  'asilo',
  'trasporti',
];

// ============================================
// MAIN ANALYZER
// ============================================

export function analyzeRisks(
  detrazioni: Detrazione[],
  userInfo?: UserInfo
): Warning[] {
  const warnings: Warning[] = [];
  let warningIndex = 0;

  const generateId = () => `warn_${Date.now()}_${warningIndex++}`;

  // 1. Check Soglie Reddito
  const sogliaRedditoWarnings = checkSoglieReddito(detrazioni, userInfo, generateId);
  warnings.push(...sogliaRedditoWarnings);

  // 2. Check Capienza Fiscale
  const capienzaWarnings = checkCapienza(detrazioni, userInfo, generateId);
  warnings.push(...capienzaWarnings);

  // 3. Check Duplicati
  const duplicatiWarnings = checkDuplicati(detrazioni, generateId);
  warnings.push(...duplicatiWarnings);

  // 4. Check Importi Anomali
  const importiAnomaliWarnings = checkImportiAnomali(detrazioni, generateId);
  warnings.push(...importiAnomaliWarnings);

  // 5. Check Documenti Mancanti
  const documentiWarnings = checkDocumentiMancanti(detrazioni, userInfo, generateId);
  warnings.push(...documentiWarnings);

  // 6. Check se serve CAF (meta-warning)
  const totaleRecuperabile = detrazioni.reduce((sum, d) => sum + d.recuperabile, 0);
  const cafWarnings = checkNecessitaCAF(warnings, totaleRecuperabile, generateId);
  warnings.push(...cafWarnings);

  // Ordina per severità (error > warning > info)
  return sortBySeverity(warnings);
}

// ============================================
// CHECK FUNCTIONS
// ============================================

function checkSoglieReddito(
  detrazioni: Detrazione[],
  userInfo: UserInfo | undefined,
  generateId: () => string
): Warning[] {
  const warnings: Warning[] = [];

  for (const detrazione of detrazioni) {
    const categoriaLower = detrazione.detrazione.toLowerCase();

    // Bonus figli / affitto giovani richiedono reddito < 95.000€
    if (
      DETRAZIONI_LIMITE_REDDITO.some(cat => categoriaLower.includes(cat)) ||
      categoriaLower.includes('affitto') ||
      categoriaLower.includes('figlio') ||
      categoriaLower.includes('figli')
    ) {
      // Se non abbiamo info sul reddito, avvisiamo
      if (!userInfo?.redditoAnnuo) {
        warnings.push({
          id: generateId(),
          tipo: 'soglia_reddito',
          severita: 'warning',
          titolo: 'Verifica limite reddito',
          messaggio: `La detrazione "${detrazione.detrazione}" potrebbe richiedere un reddito inferiore a €${CONFIG.soglieBonusFigli.toLocaleString('it-IT')}. Non abbiamo informazioni sul tuo reddito.`,
          suggerimento: 'Verifica di rientrare nei limiti di reddito previsti dalla normativa. In caso di dubbio, consulta un CAF.',
          detrazioneId: detrazione.detrazione,
        });
      } else if (userInfo.redditoAnnuo > CONFIG.soglieBonusFigli) {
        warnings.push({
          id: generateId(),
          tipo: 'soglia_reddito',
          severita: 'error',
          titolo: 'Reddito superiore al limite',
          messaggio: `La detrazione "${detrazione.detrazione}" richiede reddito < €${CONFIG.soglieBonusFigli.toLocaleString('it-IT')}. Il tuo reddito supera questo limite.`,
          suggerimento: 'Potresti non avere diritto a questa detrazione. Consulta un CAF per conferma.',
          detrazioneId: detrazione.detrazione,
        });
      }
    }
  }

  return warnings;
}

function checkCapienza(
  detrazioni: Detrazione[],
  userInfo: UserInfo | undefined,
  generateId: () => string
): Warning[] {
  const warnings: Warning[] = [];

  const totaleDetrazioni = detrazioni.reduce((sum, d) => sum + d.recuperabile, 0);
  const irpefLordo = userInfo?.irpefLordo || CONFIG.stimaIrpefDefault;

  if (totaleDetrazioni > irpefLordo) {
    warnings.push({
      id: generateId(),
      tipo: 'capienza',
      severita: 'warning',
      titolo: 'Possibile incapienza fiscale',
      messaggio: `Le tue detrazioni (€${totaleDetrazioni.toFixed(2)}) superano l'IRPEF lordo stimato (€${irpefLordo.toFixed(2)}). Potresti non recuperare l'intero importo.`,
      suggerimento: 'Le detrazioni IRPEF non possono superare l\'imposta lorda dovuta. L\'eccedenza non è rimborsabile (salvo casi specifici). Valuta di ripartire alcune spese su più anni se possibile.',
    });
  } else if (totaleDetrazioni > irpefLordo * 0.8) {
    warnings.push({
      id: generateId(),
      tipo: 'capienza',
      severita: 'info',
      titolo: 'Capienza fiscale quasi esaurita',
      messaggio: `Le tue detrazioni (€${totaleDetrazioni.toFixed(2)}) si avvicinano all'IRPEF lordo stimato (€${irpefLordo.toFixed(2)}).`,
      suggerimento: 'Tieni monitorata la capienza fiscale per evitare di perdere detrazioni.',
    });
  }

  return warnings;
}

function checkDuplicati(
  detrazioni: Detrazione[],
  generateId: () => string
): Warning[] {
  const warnings: Warning[] = [];
  const checked = new Set<number>();

  for (let i = 0; i < detrazioni.length; i++) {
    if (checked.has(i)) continue;

    const d1 = detrazioni[i];
    const cat1 = d1.detrazione.toLowerCase();

    // Controlla solo categorie "duplicabili"
    if (!CATEGORIE_DUPLICABILI.some(cat => cat1.includes(cat))) continue;

    for (let j = i + 1; j < detrazioni.length; j++) {
      if (checked.has(j)) continue;

      const d2 = detrazioni[j];
      const cat2 = d2.detrazione.toLowerCase();

      // Stessa categoria o categoria simile
      if (cat1 === cat2 || cat1.includes(cat2) || cat2.includes(cat1)) {
        // Importo simile (±10%)
        const diff = Math.abs(d1.importoSpeso - d2.importoSpeso);
        const media = (d1.importoSpeso + d2.importoSpeso) / 2;

        if (media > 0 && diff / media <= CONFIG.tolleranzaDuplicato) {
          warnings.push({
            id: generateId(),
            tipo: 'duplicato',
            severita: 'warning',
            titolo: 'Possibile duplicato rilevato',
            messaggio: `Due spese simili nella categoria "${d1.detrazione}": €${d1.importoSpeso.toFixed(2)} e €${d2.importoSpeso.toFixed(2)}.`,
            suggerimento: 'Verifica di non aver inserito la stessa spesa due volte. Se sono spese diverse, ignora questo avviso.',
            detrazioneId: d1.detrazione,
          });
          checked.add(j);
        }
      }
    }
  }

  return warnings;
}

function checkImportiAnomali(
  detrazioni: Detrazione[],
  generateId: () => string
): Warning[] {
  const warnings: Warning[] = [];

  for (const detrazione of detrazioni) {
    const categoriaLower = detrazione.detrazione.toLowerCase();

    // Medicine > 5.000€
    if (
      (categoriaLower.includes('medicine') || categoriaLower.includes('farmac')) &&
      detrazione.importoSpeso > CONFIG.sogliaImportoMedicine
    ) {
      warnings.push({
        id: generateId(),
        tipo: 'importo_anomalo',
        severita: 'warning',
        titolo: 'Importo medicine elevato',
        messaggio: `Spese per medicine di €${detrazione.importoSpeso.toFixed(2)} (superiore a €${CONFIG.sogliaImportoMedicine.toLocaleString('it-IT')}).`,
        suggerimento: 'Importi elevati di farmaci potrebbero attirare controlli. Assicurati di conservare tutti gli scontrini parlanti con codice fiscale.',
        detrazioneId: detrazione.detrazione,
      });
    }

    // Qualsiasi spesa singola > 10.000€
    if (detrazione.importoSpeso > CONFIG.sogliaImportoSingolo) {
      warnings.push({
        id: generateId(),
        tipo: 'importo_anomalo',
        severita: 'warning',
        titolo: 'Importo elevato',
        messaggio: `Spesa singola di €${detrazione.importoSpeso.toFixed(2)} per "${detrazione.detrazione}".`,
        suggerimento: 'Per importi elevati, assicurati di avere documentazione completa: fatture, ricevute di pagamento tracciabile, eventuale dichiarazione del professionista.',
        detrazioneId: detrazione.detrazione,
      });
    }
  }

  return warnings;
}

function checkDocumentiMancanti(
  detrazioni: Detrazione[],
  userInfo: UserInfo | undefined,
  generateId: () => string
): Warning[] {
  const warnings: Warning[] = [];

  for (const detrazione of detrazioni) {
    const categoriaLower = detrazione.detrazione.toLowerCase();

    // Ristrutturazioni richiedono bonifico parlante
    if (
      categoriaLower.includes('ristruttur') ||
      categoriaLower.includes('bonifico') ||
      categoriaLower.includes('edil')
    ) {
      // Se non sappiamo se ha il bonifico parlante
      if (!userInfo?.haDocumentiBonifico) {
        warnings.push({
          id: generateId(),
          tipo: 'documenti_mancanti',
          severita: 'error',
          titolo: 'Richiesto bonifico parlante',
          messaggio: `Per "${detrazione.detrazione}" è obbligatorio il bonifico parlante con causale specifica (art.16-bis DPR 917/86).`,
          suggerimento: 'Il bonifico deve contenere: causale con riferimento normativo, codice fiscale del beneficiario, partita IVA/codice fiscale dell\'impresa. Senza questo documento la detrazione NON è valida.',
          detrazioneId: detrazione.detrazione,
        });
      }
    }

    // Mobili richiedono documentazione ristrutturazione collegata
    if (categoriaLower.includes('mobili') || categoriaLower.includes('arredo')) {
      warnings.push({
        id: generateId(),
        tipo: 'documenti_mancanti',
        severita: 'info',
        titolo: 'Bonus Mobili collegato a ristrutturazione',
        messaggio: 'Il Bonus Mobili è valido solo se collegato a una ristrutturazione in corso o recente.',
        suggerimento: 'Conserva la documentazione della ristrutturazione (CILA/SCIA, bonifici) insieme alle fatture dei mobili.',
        detrazioneId: detrazione.detrazione,
      });
    }
  }

  return warnings;
}

function checkNecessitaCAF(
  existingWarnings: Warning[],
  totaleRecuperabile: number,
  generateId: () => string
): Warning[] {
  const warnings: Warning[] = [];

  const warningsNonInfo = existingWarnings.filter(w => w.severita !== 'info');
  const hasErrors = existingWarnings.some(w => w.severita === 'error');

  // Se > 3 warnings o errori presenti o totale > 2.000€
  if (
    warningsNonInfo.length >= CONFIG.sogliaWarningsCAF ||
    hasErrors ||
    totaleRecuperabile > CONFIG.sogliaTotaleCAF
  ) {
    warnings.push({
      id: generateId(),
      tipo: 'verifica_caf',
      severita: hasErrors ? 'error' : 'warning',
      titolo: 'Consigliata verifica CAF',
      messaggio: `Data la complessità della pratica (${existingWarnings.length} avvisi, €${totaleRecuperabile.toFixed(2)} di detrazioni), consigliamo una verifica professionale.`,
      suggerimento: 'Un CAF o commercialista può verificare la correttezza dei calcoli, la completezza della documentazione e massimizzare il tuo risparmio fiscale. Il costo del servizio è anch\'esso detraibile.',
    });
  }

  return warnings;
}

// ============================================
// HELPERS
// ============================================

function sortBySeverity(warnings: Warning[]): Warning[] {
  const order: Record<SeveritaWarning, number> = {
    error: 0,
    warning: 1,
    info: 2,
  };

  return [...warnings].sort((a, b) => order[a.severita] - order[b.severita]);
}

// ============================================
// EXPORTS
// ============================================

export { CONFIG as DEVILS_ADVOCATE_CONFIG };
