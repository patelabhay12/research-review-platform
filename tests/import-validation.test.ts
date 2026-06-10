import { describe, it, expect } from 'vitest'
import { importRowSchema as rowSchema, normalizeRow } from '@/lib/schemas'

describe('Row Normalization', () => {
  it('should map various column headers to schema fields and convert values to strings', () => {
    const raw = {
      'Article Title': 'Test Title',
      'PMID': 12345,
      'DOI': '10.1234/5678',
      'Journal/Book': 'Nature'
    }
    const normalized = normalizeRow(raw)
    expect(normalized).toEqual({
      title: 'Test Title',
      pmid: '12345',
      doi: '10.1234/5678',
      journalBook: 'Nature'
    })
  })

  it('should guarantee a title field is set even if empty', () => {
    const raw = { 'PMID': 12345 }
    const normalized = normalizeRow(raw)
    expect(normalized.title).toBe('')
  })
})

describe('Import Validation Rules', () => {
  it('should accept a valid row with Title and PMID', () => {
    const result = rowSchema.safeParse({ title: 'AI in Medicine', pmid: '123456' })
    expect(result.success).toBe(true)
  })

  it('should accept a valid row with Title and DOI', () => {
    const result = rowSchema.safeParse({ title: 'AI in Medicine', doi: '10.1038/s41591' })
    expect(result.success).toBe(true)
  })

  it('should accept a valid row with Title, PMID, and DOI', () => {
    const result = rowSchema.safeParse({ title: 'AI in Medicine', pmid: '123', doi: '10.1038/s41591' })
    expect(result.success).toBe(true)
  })

  it('should reject a row missing Title', () => {
    const result = rowSchema.safeParse({ pmid: '123456' })
    expect(result.success).toBe(false)
  })

  it('should reject a row with empty Title string', () => {
    const result = rowSchema.safeParse({ title: '', pmid: '123456' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Title is required')
    }
  })

  it('should reject a row missing both PMID and DOI', () => {
    const result = rowSchema.safeParse({ title: 'A valid title' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Either PMID or DOI is required')
    }
  })
})
