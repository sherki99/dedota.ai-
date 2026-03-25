// Lib barrel export
export { processOCR, needsLLMFallback } from './ocr-service';
export { isLLMEnabled, ocrFallbackLLM, matcherFallbackLLM, classifySpesaLLM, anonymizeText } from './llm-service';
export { matchDetrazione, matchMultipleDetrazioni, validateAnnoFiscale } from './matcher-service';
export { generatePDF } from './pdf-service';
