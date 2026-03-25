// ============================================
// Export Service - DEDOTTO.ai
// Export scan data to Excel/CSV (M18)
// ============================================

import { formatDate, formatAmount } from './utils'

// ============================================
// Types
// ============================================

interface ExportableScan {
  id: string
  createdAt: Date | string
  tipoSpesa?: string
  importo?: number
  recuperabile?: number
  percentuale?: number
  categoria?: string
  note?: string
}

type ExportFormat = 'csv' | 'xlsx'

// ============================================
// CSV Export
// ============================================

/**
 * Generate CSV content from scan data
 */
export function generateCSV(scans: ExportableScan[]): string {
  // Headers
  const headers = [
    'Data',
    'Tipo Spesa',
    'Importo',
    'Recuperabile',
    'Percentuale',
    'Categoria',
    'Note',
  ]

  // Rows
  const rows = scans.map((scan) => [
    formatDate(scan.createdAt, 'short'),
    escapeCSV(scan.tipoSpesa || '-'),
    scan.importo?.toFixed(2) || '0.00',
    scan.recuperabile?.toFixed(2) || '0.00',
    scan.percentuale ? `${scan.percentuale}%` : '-',
    escapeCSV(scan.categoria || '-'),
    escapeCSV(scan.note || ''),
  ])

  // Combine
  const csvContent = [
    headers.join(';'),
    ...rows.map((row) => row.join(';')),
  ].join('\n')

  // Add BOM for Excel UTF-8 compatibility
  return '\uFEFF' + csvContent
}

/**
 * Escape CSV value (handle semicolons, quotes, newlines)
 */
function escapeCSV(value: string): string {
  if (value.includes(';') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

// ============================================
// Excel (XLSX) Export
// ============================================

/**
 * Generate simple XLSX file
 * Uses a lightweight approach without external libraries
 */
export function generateXLSX(scans: ExportableScan[]): Blob {
  // Create XML spreadsheet (Excel 2003 XML format)
  const xml = createExcelXML(scans)
  return new Blob([xml], {
    type: 'application/vnd.ms-excel',
  })
}

function createExcelXML(scans: ExportableScan[]): string {
  const headers = ['Data', 'Tipo Spesa', 'Importo (€)', 'Recuperabile (€)', 'Percentuale', 'Categoria', 'Note']

  const rows = scans.map((scan) => [
    formatDate(scan.createdAt, 'short'),
    scan.tipoSpesa || '-',
    scan.importo?.toFixed(2) || '0.00',
    scan.recuperabile?.toFixed(2) || '0.00',
    scan.percentuale ? `${scan.percentuale}%` : '-',
    scan.categoria || '-',
    scan.note || '',
  ])

  // Calculate totals
  const totaleImporto = scans.reduce((sum, s) => sum + (s.importo || 0), 0)
  const totaleRecuperabile = scans.reduce((sum, s) => sum + (s.recuperabile || 0), 0)

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1"/>
      <Interior ss:Color="#E8E8E8" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="Currency">
      <NumberFormat ss:Format="#,##0.00"/>
    </Style>
    <Style ss:ID="Total">
      <Font ss:Bold="1"/>
      <Interior ss:Color="#D4EDDA" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Detrazioni">
    <Table>
      <Row>
        ${headers.map((h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXML(h)}</Data></Cell>`).join('')}
      </Row>
      ${rows.map((row) => `
      <Row>
        ${row.map((cell, i) => {
          const isNumber = i === 2 || i === 3
          return isNumber
            ? `<Cell ss:StyleID="Currency"><Data ss:Type="Number">${cell.replace(',', '.')}</Data></Cell>`
            : `<Cell><Data ss:Type="String">${escapeXML(cell)}</Data></Cell>`
        }).join('')}
      </Row>`).join('')}
      <Row>
        <Cell ss:StyleID="Total"><Data ss:Type="String">TOTALE</Data></Cell>
        <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
        <Cell ss:StyleID="Total"><Data ss:Type="Number">${totaleImporto.toFixed(2)}</Data></Cell>
        <Cell ss:StyleID="Total"><Data ss:Type="Number">${totaleRecuperabile.toFixed(2)}</Data></Cell>
        <Cell ss:StyleID="Total" ss:MergeAcross="2"><Data ss:Type="String"></Data></Cell>
      </Row>
    </Table>
  </Worksheet>
</Workbook>`

  return xml
}

function escapeXML(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

// ============================================
// Download Helpers
// ============================================

/**
 * Trigger file download in browser
 */
export function downloadFile(content: string | Blob, filename: string, mimeType: string): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  // Clean up
  setTimeout(() => URL.revokeObjectURL(url), 100)
}

/**
 * Export scans to file
 */
export function exportScans(
  scans: ExportableScan[],
  format: ExportFormat = 'csv',
  filename?: string
): void {
  const date = new Date().toISOString().split('T')[0]
  const defaultFilename = `detrazioni_${date}`

  if (format === 'csv') {
    const csv = generateCSV(scans)
    downloadFile(csv, `${filename || defaultFilename}.csv`, 'text/csv;charset=utf-8')
  } else {
    const xlsx = generateXLSX(scans)
    downloadFile(xlsx, `${filename || defaultFilename}.xls`, 'application/vnd.ms-excel')
  }
}

// ============================================
// Summary Export
// ============================================

/**
 * Generate summary report
 */
export function generateSummaryCSV(scans: ExportableScan[]): string {
  // Group by category
  const byCategory = scans.reduce((acc, scan) => {
    const cat = scan.categoria || 'Altro'
    if (!acc[cat]) {
      acc[cat] = { count: 0, importo: 0, recuperabile: 0 }
    }
    acc[cat].count++
    acc[cat].importo += scan.importo || 0
    acc[cat].recuperabile += scan.recuperabile || 0
    return acc
  }, {} as Record<string, { count: number; importo: number; recuperabile: number }>)

  const headers = ['Categoria', 'N. Scontrini', 'Totale Speso', 'Totale Recuperabile']

  const rows = Object.entries(byCategory)
    .sort((a, b) => b[1].recuperabile - a[1].recuperabile)
    .map(([cat, data]) => [
      cat,
      data.count.toString(),
      formatAmount(data.importo),
      formatAmount(data.recuperabile),
    ])

  // Grand total
  const grandTotal = Object.values(byCategory).reduce(
    (acc, data) => ({
      count: acc.count + data.count,
      importo: acc.importo + data.importo,
      recuperabile: acc.recuperabile + data.recuperabile,
    }),
    { count: 0, importo: 0, recuperabile: 0 }
  )

  rows.push([
    'TOTALE',
    grandTotal.count.toString(),
    formatAmount(grandTotal.importo),
    formatAmount(grandTotal.recuperabile),
  ])

  return '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n')
}
