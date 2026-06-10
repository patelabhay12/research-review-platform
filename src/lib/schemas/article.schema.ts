import { z } from "zod";


function toOptionalString(val: unknown): string | undefined {
  if (val === null || val === undefined) return undefined;
  const str = String(val).trim();
  return str.length > 0 ? str : undefined;
}

export const importRowSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    pmid: z.string().optional(),
    doi: z.string().optional(),
    authors: z.string().optional(),
    citation: z.string().optional(),
    firstAuthor: z.string().optional(),
    journalBook: z.string().optional(),
    publicationYear: z.string().optional(),
    createDate: z.string().optional(),
    pmcid: z.string().optional(),
    nihmsId: z.string().optional(),
  })
  .refine((data) => data.pmid || data.doi, {
    message: "Either PMID or DOI is required",
  });

export type ImportRow = z.infer<typeof importRowSchema>;


const COLUMN_MAP: Record<string, string> = {
  
  title: "title",
  "article title": "title",
  
  pmid: "pmid",
  doi: "doi",
  pmcid: "pmcid",
  "nihms id": "nihmsId",
  authors: "authors",
  "first author": "firstAuthor",
  citation: "citation",
  "journal/book": "journalBook",
  journal: "journalBook",
  "publication year": "publicationYear",
  "create date": "createDate",
};


export function normalizeRow(
  row: Record<string, unknown>
): Record<string, string | undefined> {
  const normalized: Record<string, string | undefined> = {};

  for (const [rawKey, rawValue] of Object.entries(row)) {
    const mappedKey = COLUMN_MAP[rawKey.toLowerCase().trim()];
    if (mappedKey && normalized[mappedKey] === undefined) {
      normalized[mappedKey] = toOptionalString(rawValue);
    }
  }

  if (!normalized.title) {
    normalized.title = "";
  }

  return normalized;
}


const REVIEW_STATUSES = ["PENDING", "INCLUDED", "EXCLUDED", "MAYBE"] as const;
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;

export const updateArticleSchema = z.object({
  articleId: z.string().min(1, "Article ID is required"),
  projectId: z.string().min(1, "Project ID is required"),
  reviewStatus: z.enum(REVIEW_STATUSES).optional(),
  priority: z
    .enum(PRIORITIES)
    .nullable()
    .optional(),
  reviewerNotes: z.string().nullable().optional(),
  tagIds: z.array(z.string()).optional(),
});

export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;

export const bulkUpdateArticleSchema = z.object({
  articleIds: z.array(z.string()).min(1, "At least one article ID is required"),
  projectId: z.string().min(1, "Project ID is required"),
  reviewStatus: z.enum(REVIEW_STATUSES).optional(),
  priority: z
    .enum(PRIORITIES)
    .nullable()
    .optional(),
});

export type BulkUpdateArticleInput = z.infer<typeof bulkUpdateArticleSchema>;
