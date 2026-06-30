import type { ExtractedPage, TextLine } from '@/types'
import { uid } from '@/utils/format'

// We load PDF.js dynamically to avoid SSR issues
let pdfjs: typeof import('pdfjs-dist') | null = null

async function getPDFjs() {
  if (pdfjs) return pdfjs
  pdfjs = await import('pdfjs-dist')
  // Set worker source using CDN to avoid bundling issues
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`
  return pdfjs
}

// ─── Text Item from PDF.js ────────────────────────────────────────────────────
interface PDFTextItem {
  str: string
  transform: number[]
  width: number
  height: number
  fontName: string
  hasEOL: boolean
}

// ─── Line grouping helpers ────────────────────────────────────────────────────

const MIN_LINE_LENGTH = 3
const HEADING_MIN_HEIGHT = 14

function isLikelyHeading(item: PDFTextItem): boolean {
  return item.height >= HEADING_MIN_HEIGHT || (item.str === item.str.toUpperCase() && item.str.length > 4)
}

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // remove control chars
    .trim()
}

function isPageArtifact(text: string): boolean {
  const cleaned = text.trim()
  // Skip pure numbers (page numbers), very short strings, or headers/footers patterns
  if (cleaned.length < MIN_LINE_LENGTH) return true
  if (/^\d+$/.test(cleaned)) return true
  return false
}

// Group PDF text items into lines by their Y coordinate
function groupItemsIntoLines(items: PDFTextItem[]): Array<{
  y: number
  text: string
  height: number
  isHeading: boolean
}> {
  if (items.length === 0) return []

  const TOLERANCE = 3 // px tolerance for same line

  const lineMap = new Map<number, { texts: string[]; height: number; items: PDFTextItem[] }>()

  for (const item of items) {
    if (!item.str?.trim()) continue
    const y = Math.round(item.transform[5])
    // Find existing line within tolerance
    let matchedY: number | null = null
    for (const existingY of lineMap.keys()) {
      if (Math.abs(existingY - y) <= TOLERANCE) {
        matchedY = existingY
        break
      }
    }
    const key = matchedY ?? y
    if (!lineMap.has(key)) {
      lineMap.set(key, { texts: [], height: item.height, items: [] })
    }
    const line = lineMap.get(key)!
    line.texts.push(item.str)
    line.items.push(item)
    line.height = Math.max(line.height, item.height)
  }

  // Sort by Y descending (PDF coordinate system: 0 is bottom)
  const sortedEntries = Array.from(lineMap.entries()).sort(([a], [b]) => b - a)

  return sortedEntries.map(([y, line]) => ({
    y,
    text: cleanText(line.texts.join(' ')),
    height: line.height,
    isHeading: line.items.some(isLikelyHeading),
  }))
}

// Detect paragraph breaks based on Y gap between lines
function assignParagraphs(
  lines: Array<{ y: number; text: string; height: number; isHeading: boolean }>
): Array<{ y: number; text: string; height: number; isHeading: boolean; paragraphIndex: number }> {
  if (lines.length === 0) return []

  const PARAGRAPH_GAP_FACTOR = 1.6 // if gap > factor * avg line height, new paragraph

  // Calculate average line height
  const avgHeight = lines.reduce((s, l) => s + l.height, 0) / lines.length
  const threshold = avgHeight * PARAGRAPH_GAP_FACTOR

  let paragraphIndex = 0
  const result = []

  for (let i = 0; i < lines.length; i++) {
    if (i === 0) {
      result.push({ ...lines[i], paragraphIndex: 0 })
      continue
    }
    const gap = lines[i - 1].y - lines[i].y
    if (gap > threshold || lines[i].isHeading) {
      paragraphIndex++
    }
    result.push({ ...lines[i], paragraphIndex })
  }

  return result
}

// ─── Main Extraction Function ─────────────────────────────────────────────────

export async function extractPDFText(
  data: ArrayBuffer,
  onProgress?: (page: number, total: number) => void
): Promise<{ pages: ExtractedPage[]; allLines: TextLine[] }> {
  const lib = await getPDFjs()

  const pdf = await lib.getDocument({ data: data.slice(0) }).promise
  const numPages = pdf.numPages

  const pages: ExtractedPage[] = []
  const allLines: TextLine[] = []
  let globalLineIndex = 0

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    onProgress?.(pageNum, numPages)

    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()

    const rawItems = textContent.items as PDFTextItem[]
    const grouped = groupItemsIntoLines(rawItems)
    const withParagraphs = assignParagraphs(grouped)

    const pageLines: TextLine[] = []

    for (let localIdx = 0; localIdx < withParagraphs.length; localIdx++) {
      const item = withParagraphs[localIdx]
      if (isPageArtifact(item.text)) continue

      const line: TextLine = {
        id: uid(),
        text: item.text,
        pageNumber: pageNum,
        lineIndex: globalLineIndex,
        localIndex: localIdx,
        paragraphIndex: item.paragraphIndex,
        isHeading: item.isHeading,
        wordCount: item.text.split(/\s+/).filter(Boolean).length,
      }

      pageLines.push(line)
      allLines.push(line)
      globalLineIndex++
    }

    pages.push({
      pageNumber: pageNum,
      lines: pageLines,
      rawText: pageLines.map((l) => l.text).join('\n'),
    })
  }

  return { pages, allLines }
}

// ─── Count pages without full extraction ─────────────────────────────────────

export async function getPDFPageCount(data: ArrayBuffer): Promise<number> {
  const lib = await getPDFjs()
  const pdf = await lib.getDocument({ data: data.slice(0) }).promise
  return pdf.numPages
}

// ─── Search helper ────────────────────────────────────────────────────────────

export function searchLines(
  lines: TextLine[],
  query: string
): Array<{ lineIndex: number; pageNumber: number; lineText: string; matchStart: number; matchEnd: number }> {
  if (!query.trim()) return []
  const lower = query.toLowerCase()
  const results = []

  for (const line of lines) {
    const text = line.text.toLowerCase()
    let start = 0
    let idx: number
    while ((idx = text.indexOf(lower, start)) !== -1) {
      results.push({
        lineIndex: line.lineIndex,
        pageNumber: line.pageNumber,
        lineText: line.text,
        matchStart: idx,
        matchEnd: idx + lower.length,
      })
      start = idx + lower.length
    }
  }

  return results
}
