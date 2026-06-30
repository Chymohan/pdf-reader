import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'pdf-reader-db'
const DB_VERSION = 1
const PDF_STORE = 'pdfs'
const EXTRACTED_STORE = 'extracted'

interface PDFReaderDB {
  pdfs: {
    key: string
    value: { id: string; data: ArrayBuffer; name: string }
  }
  extracted: {
    key: string
    value: { id: string; text: string }
  }
}

let dbPromise: Promise<IDBPDatabase<PDFReaderDB>> | null = null

function getDB(): Promise<IDBPDatabase<PDFReaderDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PDFReaderDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(PDF_STORE)) {
          db.createObjectStore(PDF_STORE, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(EXTRACTED_STORE)) {
          db.createObjectStore(EXTRACTED_STORE, { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

export async function storePDF(id: string, data: ArrayBuffer, name: string): Promise<void> {
  const db = await getDB()
  await db.put(PDF_STORE, { id, data, name })
}

export async function loadPDF(id: string): Promise<ArrayBuffer | null> {
  const db = await getDB()
  const record = await db.get(PDF_STORE, id)
  return record?.data ?? null
}

export async function deletePDF(id: string): Promise<void> {
  const db = await getDB()
  await db.delete(PDF_STORE, id)
  await db.delete(EXTRACTED_STORE, id)
}

export async function storeExtractedText(id: string, text: string): Promise<void> {
  const db = await getDB()
  await db.put(EXTRACTED_STORE, { id, text })
}

export async function loadExtractedText(id: string): Promise<string | null> {
  const db = await getDB()
  const record = await db.get(EXTRACTED_STORE, id)
  return record?.text ?? null
}

export async function getAllPDFIds(): Promise<string[]> {
  const db = await getDB()
  return db.getAllKeys(PDF_STORE) as Promise<string[]>
}
