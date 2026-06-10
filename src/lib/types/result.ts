

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };


export interface ImportResultData {
  batchId: string;
  successfulRows: number;
  failedRows: number;
  message: string;
  errors?: { rowNumber: number; errorMessage: string }[];
}


export interface ArticleUpdateData {
  articleId: string;
}


export interface BulkUpdateData {
  updatedCount: number;
}



export type ImportResult = ActionResult<ImportResultData>;
export type ArticleUpdateResult = ActionResult<ArticleUpdateData>;
export type BulkUpdateResult = ActionResult<BulkUpdateData>;



export function ok<T>(data: T): ActionResult<T> {
  return { success: true, data };
}


export function fail<T = never>(error: string): ActionResult<T> {
  return { success: false, error };
}
