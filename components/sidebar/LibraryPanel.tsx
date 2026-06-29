'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { FileText, Plus, Trash2, Upload } from 'lucide-react'
import { useAppStore } from '@/store'
import { usePDFLoader } from '@/hooks/usePDFLoader'
import { deletePDF } from '@/lib/idb'
import { IconButton } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { formatBytes, formatRelativeTime, truncate } from '@/utils/format'
import type { useTTS } from '@/hooks/useTTS'

interface LibraryPanelProps {
  tts: ReturnType<typeof useTTS>
}

export function LibraryPanel({ tts }: LibraryPanelProps) {
  const { pdfs, activePdfId, removePdf } = useAppStore()
  const { loadFromFile, loadPDFById, loading, progress, progressLabel } = usePDFLoader()

  const onDrop = useCallback(
    (files: File[]) => {
      if (files[0]) loadFromFile(files[0])
    },
    [loadFromFile]
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: loading,
    noClick: true,
  })

  const handleDelete = async (e: React.MouseEvent, pdfId: string) => {
    e.stopPropagation()
    if (!confirm('Remove this PDF from your library?')) return
    tts.stop()
    await deletePDF(pdfId)
    removePdf(pdfId)
  }

  const handleSelect = async (pdfId: string) => {
    if (pdfId === activePdfId) return
    tts.stop()
    await loadPDFById(pdfId)
  }

  return (
    <div className="h-full flex flex-col" {...getRootProps()}>
      <input {...getInputProps()} aria-label="Upload PDF to library" />

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/30 shrink-0">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Library
        </span>
        <IconButton
          label="Add PDF"
          size="xs"
          variant="subtle"
          onClick={open}
          disabled={loading}
        >
          <Plus className="w-3.5 h-3.5" />
        </IconButton>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="px-3 py-2 border-b border-border/30 shrink-0">
          <div className="flex justify-between text-[11px] text-text-muted mb-1.5">
            <span>{progressLabel}</span>
            <span className="font-mono text-accent">{progress}%</span>
          </div>
          <div className="h-1 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Drop hint when dragging */}
      {isDragActive && (
        <div className="absolute inset-0 bg-accent/10 border-2 border-dashed border-accent rounded-none z-10 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-2 text-accent">
            <Upload className="w-6 h-6" />
            <span className="text-sm font-medium">Drop PDF here</span>
          </div>
        </div>
      )}

      {/* PDF List */}
      <div className="flex-1 overflow-y-auto py-1">
        {pdfs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-elevated flex items-center justify-center">
              <FileText className="w-5 h-5 text-text-muted" />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium">No PDFs yet</p>
              <p className="text-xs text-text-muted mt-0.5">
                Drop a PDF here or click + to add
              </p>
            </div>
          </div>
        ) : (
          pdfs.map((pdf) => {
            const isActive = pdf.id === activePdfId
            return (
              <button
                key={pdf.id}
                onClick={() => handleSelect(pdf.id)}
                className={cn(
                  'w-full text-left px-3 py-2.5 flex items-start gap-2.5 transition-all group',
                  'hover:bg-elevated/70 focus-visible:outline-none focus-visible:bg-elevated',
                  isActive && 'bg-accent/8 border-r-2 border-accent'
                )}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`Open ${pdf.name}`}
              >
                <div
                  className={cn(
                    'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                    isActive ? 'bg-accent/15' : 'bg-elevated group-hover:bg-border'
                  )}
                >
                  <FileText
                    className={cn('w-3.5 h-3.5', isActive ? 'text-accent' : 'text-text-muted')}
                    aria-hidden="true"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'text-xs font-medium leading-tight truncate',
                      isActive ? 'text-accent' : 'text-text-secondary group-hover:text-text-primary'
                    )}
                  >
                    {truncate(pdf.name, 30)}
                  </p>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    {pdf.pageCount}p · {formatBytes(pdf.size)}
                  </p>
                  {pdf.readingProgress > 0 && (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <div className="flex-1 h-0.5 bg-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent/60 rounded-full"
                          style={{ width: `${pdf.readingProgress}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-text-muted tabular-nums">
                        {pdf.readingProgress}%
                      </span>
                    </div>
                  )}
                  {pdf.lastReadAt && (
                    <p className="text-[10px] text-text-muted/60 mt-0.5">
                      {formatRelativeTime(pdf.lastReadAt)}
                    </p>
                  )}
                </div>

                <IconButton
                  label="Remove PDF"
                  size="xs"
                  variant="danger"
                  className="opacity-0 group-hover:opacity-100 shrink-0"
                  onClick={(e) => handleDelete(e, pdf.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </IconButton>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
