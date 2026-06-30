'use client'

import { useState, useCallback } from 'react'
import { useAppStore } from '@/store'
import { extractPDFText, getPDFPageCount } from '@/lib/pdf-extractor'
import { storePDF, loadPDF, storeExtractedText, loadExtractedText } from '@/lib/idb'
import { uid } from '@/utils/format'
import type { PDFDocument } from '@/types'

interface LoadState {
  loading: boolean
  progress: number
  progressLabel: string
  error: string | null
}

export function usePDFLoader() {
  const { addPdf, setActivePdf, setExtracted, pdfs } = useAppStore()
  const [state, setState] = useState<LoadState>({
    loading: false,
    progress: 0,
    progressLabel: '',
    error: null,
  })

  const setProgress = (progress: number, label: string) => {
    setState((s) => ({ ...s, progress, progressLabel: label }))
  }

  const loadPDFById = useCallback(
    async (pdfId: string) => {
      // Check if already extracted in store
      const storeState = useAppStore.getState()
      if (storeState.allLines[pdfId]?.length > 0) {
        setActivePdf(pdfId)
        return
      }

      setState({ loading: true, progress: 0, progressLabel: 'Loading PDF…', error: null })

      try {
        // Try cached extracted text first
        const cached = await loadExtractedText(pdfId)
        if (cached) {
          const parsed = JSON.parse(cached)
          setExtracted(pdfId, parsed.pages, parsed.allLines)
          setActivePdf(pdfId)
          setState({ loading: false, progress: 100, progressLabel: 'Ready', error: null })
          return
        }

        // Load binary from IDB
        const data = await loadPDF(pdfId)
        if (!data) throw new Error('PDF not found in storage. Please re-upload.')

        setProgress(10, 'Extracting text…')
        const { pages, allLines } = await extractPDFText(data, (page, total) => {
          const pct = 10 + Math.round((page / total) * 85)
          setProgress(pct, `Reading page ${page} of ${total}…`)
        })

        // Cache extracted text
        await storeExtractedText(pdfId, JSON.stringify({ pages, allLines }))

        setExtracted(pdfId, pages, allLines)
        setActivePdf(pdfId)
        setState({ loading: false, progress: 100, progressLabel: 'Ready', error: null })
      } catch (err) {
        setState({
          loading: false,
          progress: 0,
          progressLabel: '',
          error: err instanceof Error ? err.message : 'Failed to load PDF',
        })
      }
    },
    [setActivePdf, setExtracted]
  )

  const loadFromFile = useCallback(
    async (file: File) => {
      if (!file.type.includes('pdf') && !file.name.endsWith('.pdf')) {
        setState((s) => ({ ...s, error: 'Only PDF files are supported.' }))
        return
      }

      setState({ loading: true, progress: 0, progressLabel: 'Reading file…', error: null })

      try {
        const arrayBuffer = await file.arrayBuffer()
        setProgress(5, 'Counting pages…')

        // Check if already loaded by name+size (dedup)
        const existingPdf = pdfs.find((p) => p.name === file.name && p.size === file.size)
        if (existingPdf) {
          await loadPDFById(existingPdf.id)
          return
        }

        const pageCount = await getPDFPageCount(arrayBuffer.slice(0))

        const pdfDoc: PDFDocument = {
          id: uid(),
          name: file.name.replace('.pdf', ''),
          size: file.size,
          pageCount,
          uploadedAt: Date.now(),
          currentPage: 1,
          currentLineIndex: 0,
          totalLines: 0,
          readingProgress: 0,
        }

        setProgress(10, 'Storing PDF…')
        await storePDF(pdfDoc.id, arrayBuffer.slice(0), file.name)

        setProgress(15, 'Extracting text…')
        const { pages, allLines } = await extractPDFText(arrayBuffer.slice(0), (page, total) => {
          const pct = 15 + Math.round((page / total) * 80)
          setProgress(pct, `Reading page ${page} of ${total}…`)
        })

        setProgress(97, 'Caching…')
        await storeExtractedText(pdfDoc.id, JSON.stringify({ pages, allLines }))

        addPdf({ ...pdfDoc, totalLines: allLines.length })
        setExtracted(pdfDoc.id, pages, allLines)
        setActivePdf(pdfDoc.id)

        setState({ loading: false, progress: 100, progressLabel: 'Ready', error: null })
      } catch (err) {
        setState({
          loading: false,
          progress: 0,
          progressLabel: '',
          error: err instanceof Error ? err.message : 'Failed to process PDF',
        })
      }
    },
    [addPdf, setActivePdf, setExtracted, loadPDFById, pdfs]
  )

  const clearError = useCallback(() => {
    setState((s) => ({ ...s, error: null }))
  }, [])

  return {
    loadFromFile,
    loadPDFById,
    clearError,
    ...state,
  }
}
