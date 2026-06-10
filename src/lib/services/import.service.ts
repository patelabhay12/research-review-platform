import * as xlsx from "xlsx";
import { prisma } from "@/lib/prisma";
import { importRowSchema, normalizeRow } from "@/lib/schemas";


export interface ImportRowError {
  rowNumber: number;
  errorMessage: string;
}

export interface ParsedImportResult {
  articlesToCreate: Array<Record<string, string | undefined> & { projectId: string }>;
  errors: ImportRowError[];
  successfulRows: number;
  failedRows: number;
}


export function parseExcelBuffer(
  buffer: ArrayBuffer
): Record<string, unknown>[] {
  const workbook = xlsx.read(buffer, { type: "buffer" });

  if (!workbook.SheetNames.length) {
    throw new Error("Excel file is empty — no sheets found.");
  }

  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

  if (data.length === 0) {
    throw new Error("File contains no data rows.");
  }

  return data;
}


export async function validateAndPrepareRows(
  rawRows: Record<string, unknown>[],
  projectId: string
): Promise<ParsedImportResult> {
  // Fetch existing identifiers for duplicate checking
  const existingArticles = await prisma.article.findMany({
    where: { projectId },
    select: { pmid: true, doi: true },
  });

  const existingPMIDs = new Set(
    existingArticles.map((a) => a.pmid).filter(Boolean)
  );
  const existingDOIs = new Set(
    existingArticles.map((a) => a.doi).filter(Boolean)
  );

  const articlesToCreate: ParsedImportResult["articlesToCreate"] = [];
  const errors: ImportRowError[] = [];
  let successfulRows = 0;
  let failedRows = 0;

  for (let i = 0; i < rawRows.length; i++) {
    const rowNumber = i + 2; // Excel rows are 1-indexed; header is row 1
    const normalized = normalizeRow(rawRows[i]);

    const validation = importRowSchema.safeParse(normalized);
    if (!validation.success) {
      failedRows++;
      errors.push({
        rowNumber,
        errorMessage: validation.error.issues
          .map((issue) => issue.message)
          .join(", "),
      });
      continue;
    }

    const validated = validation.data;

    if (validated.pmid && existingPMIDs.has(validated.pmid)) {
      failedRows++;
      errors.push({ rowNumber, errorMessage: "Duplicate PMID in project" });
      continue;
    }

    if (validated.doi && existingDOIs.has(validated.doi)) {
      failedRows++;
      errors.push({ rowNumber, errorMessage: "Duplicate DOI in project" });
      continue;
    }

    
    if (validated.pmid) existingPMIDs.add(validated.pmid);
    if (validated.doi) existingDOIs.add(validated.doi);

    articlesToCreate.push({ projectId, ...validated });
    successfulRows++;
  }

  return { articlesToCreate, errors, successfulRows, failedRows };
}


export async function persistImportBatch(
  projectId: string,
  userId: string,
  filename: string,
  totalRows: number,
  result: ParsedImportResult
): Promise<string> {
 
  const batch = await prisma.importBatch.create({
    data: {
      projectId,
      filename,
      totalRows,
      successfulRows: result.successfulRows,
      failedRows: result.failedRows,
      createdBy: userId,
    },
  });


  if (result.articlesToCreate.length > 0) {
    await prisma.article.createMany({
      data: result.articlesToCreate,
      skipDuplicates: true,
    });
  }


  if (result.errors.length > 0) {
    await prisma.importError.createMany({
      data: result.errors.map((e) => ({
        importBatchId: batch.id,
        ...e,
      })),
    });
  }

  return batch.id;
}
