# API Tests - DEDOTTO.ai Backend

## Endpoint: GET /health

```bash
curl http://localhost:3001/health
```

**Response:**
```json
{
  "status": "ok",
  "service": "dedotto-api",
  "timestamp": "2026-01-21T10:30:00.000Z"
}
```

---

## Endpoint: POST /api/analyze

### Test 1: Scontrino Farmacia

```bash
# Encode image to base64
BASE64=$(base64 -i farmacia.jpg | tr -d '\n')

# Send request
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d "{\"base64\": \"$BASE64\", \"annoFiscale\": 2026}"
```

**Response Success:**
```json
{
  "success": true,
  "detrazioni": [
    {
      "detrazione": "medicine",
      "importoSpeso": 85.50,
      "recuperabile": 0,
      "aliquotaApplicata": 0.19,
      "franchigiaApplicata": 129.11,
      "motivo": "Importo sotto franchigia 129.11€",
      "flagVerifica": false,
      "note": "Quadro E, righi E1-E5"
    }
  ],
  "totaleRecuperabile": 0,
  "pdfBase64": null,
  "ocrText": "FARMACIA CENTRALE SRL...",
  "ocrConfidence": 87.5,
  "errors": [],
  "processingTime": 3420,
  "disclaimer": "Calcoli indicativi IRPEF 2026 - verifica sempre con CAF o commercialista"
}
```

### Test 2: Scontrino Farmacia Alto Importo

```bash
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"base64": "...", "annoFiscale": 2026}'
```

**Response:**
```json
{
  "success": true,
  "detrazioni": [
    {
      "detrazione": "medicine",
      "importoSpeso": 500.00,
      "recuperabile": 70.47,
      "aliquotaApplicata": 0.19,
      "franchigiaApplicata": 129.11,
      "motivo": "19% su 370.89€ (dopo franchigia 129.11€)",
      "flagVerifica": false,
      "note": "Quadro E, righi E1-E5"
    }
  ],
  "totaleRecuperabile": 70.47,
  "pdfBase64": "JVBERi0xLjcKCjEgMCBvYmo...",
  "ocrConfidence": 92.3,
  "errors": [],
  "processingTime": 4150,
  "disclaimer": "..."
}
```

### Test 3: Ricevuta Palestra

```json
{
  "success": true,
  "detrazioni": [
    {
      "detrazione": "palestra",
      "importoSpeso": 350.00,
      "recuperabile": 39.90,
      "aliquotaApplicata": 0.19,
      "franchigiaApplicata": 0,
      "motivo": "19% su limite 210€",
      "flagVerifica": false,
      "note": "Quadro E, rigo E8 cod.16 - Figli 5-18 anni"
    }
  ],
  "totaleRecuperabile": 39.90
}
```

### Test 4: Bonifico Ristrutturazione

```json
{
  "success": true,
  "detrazioni": [
    {
      "detrazione": "ristrutturazione",
      "importoSpeso": 15000.00,
      "recuperabile": 750.00,
      "aliquotaApplicata": 0.50,
      "franchigiaApplicata": 0,
      "motivo": "50% in 10 rate = 750€/anno",
      "flagVerifica": true,
      "motivoFlag": "Verificare bonifico parlante",
      "note": "Quadro E, righi E41-E43 - Prorogato 2026"
    }
  ],
  "totaleRecuperabile": 750.00
}
```

---

## Error Cases

### Test 5: Invalid Base64

```bash
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"base64": "not-valid-base64"}'
```

**Response:**
```json
{
  "success": false,
  "error": "Invalid base64 image",
  "errorCode": "E001"
}
```

### Test 6: Image Too Large

```json
{
  "success": false,
  "error": "Image too large (max 5MB)",
  "errorCode": "E002"
}
```

### Test 7: OCR Failed (Low Confidence)

```json
{
  "success": false,
  "detrazioni": [],
  "totaleRecuperabile": 0,
  "pdfBase64": null,
  "ocrConfidence": 25.3,
  "errors": ["OCR confidence too low or no importo detected"],
  "processingTime": 2800
}
```

### Test 8: Empty Request

```bash
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response:**
```json
{
  "success": false,
  "error": "Invalid request",
  "details": [
    {
      "code": "too_small",
      "minimum": 100,
      "path": ["base64"],
      "message": "Base64 image required"
    }
  ]
}
```

---

## Performance Benchmarks

| Scenario | OCR Time | Matcher | PDF | Total |
|----------|----------|---------|-----|-------|
| Simple receipt | 2.1s | 15ms | 0ms | 2.2s |
| High quality image | 1.8s | 12ms | 350ms | 2.2s |
| Low quality image | 3.5s | 18ms | 0ms | 3.6s |
| Large image (4MB) | 4.2s | 15ms | 380ms | 4.6s |

**Target: < 5 seconds end-to-end**

---

## Integration with Frontend

```typescript
// In React component (Skill 5)
const analyzeReceipt = async (imageBase64: string) => {
  const response = await fetch('http://localhost:3001/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64: imageBase64, annoFiscale: 2026 }),
  });

  const data = await response.json();

  if (data.success) {
    setDetrazioni(data.detrazioni);
    setTotale(data.totaleRecuperabile);

    if (data.pdfBase64) {
      setPdfReady(true);
    }
  } else {
    setError(data.errors.join(', '));
  }
};
```

---

## Docker Test

```bash
# Build
docker build -t dedotto-api .

# Run
docker run -p 3001:3001 dedotto-api

# Test
curl http://localhost:3001/health
```

---

## Environment Variables

```bash
# .env
PORT=3001
NODE_ENV=development
LOG_LEVEL=info
MAX_IMAGE_SIZE=5242880
OCR_LANGUAGE=ita
```
