"use server";

import { requireProjectAccess, logActivity } from "@/lib/dal";
import { ok, fail, type ImportResult } from "@/lib/types";
import {
  parseExcelBuffer,
  validateAndPrepareRows,
  persistImportBatch,
} from "@/lib/services";

import { revalidatePath } from "next/cache";


export async function importArticles(
  projectId: string,
  formData: FormData
): Promise<ImportResult> {
  try {
    if (!projectId) {
      return fail("Project ID is missing. Please refresh the page and try again.");
    }

    const user = await requireProjectAccess(projectId);

    const file = formData.get("file") as File | null;
    if (!file) {
      return fail("No file uploaded.");
    }

    // --- Parse ---
    const buffer = await file.arrayBuffer();
    let rawRows: Record<string, unknown>[];
    try {
      rawRows = parseExcelBuffer(buffer);
    } catch (parseError) {
      return fail(
        parseError instanceof Error ? parseError.message : "Failed to parse the uploaded file."
      );
    }

    const result = await validateAndPrepareRows(rawRows, projectId);

    const batchId = await persistImportBatch(
      projectId,
      user.id,
      file.name,
      rawRows.length,
      result
    );

    await logActivity(
      user.id,
      "ImportBatch",
      batchId,
      `Imported ${result.successfulRows} articles, ${result.failedRows} failed`
    );


    revalidatePath(`/dashboard/projects/${projectId}/articles`);

    return ok({
      batchId,
      successfulRows: result.successfulRows,
      failedRows: result.failedRows,
      message: `Import complete. ${result.successfulRows} successful, ${result.failedRows} failed.`,
      errors: result.errors.slice(0, 50),
    });
  } catch (error: unknown) {
    console.error("Import Error:", error);
    const message =
      error instanceof Error ? error.message : String(error);
    return fail(`Failed to process the import file: ${message}`);
  }
}
