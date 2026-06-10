"use server";

import { requireProjectAccess, logActivity } from "@/lib/dal";
import { updateArticleSchema, bulkUpdateArticleSchema } from "@/lib/schemas";
import {
  updateArticle as updateArticleService,
  bulkUpdateArticles as bulkUpdateService,
} from "@/lib/services";
import {
  ok,
  fail,
  type ArticleUpdateResult,
  type BulkUpdateResult,
} from "@/lib/types";
import type { UpdateArticleInput, BulkUpdateArticleInput } from "@/lib/schemas";


export async function updateArticle(
  data: UpdateArticleInput
): Promise<ArticleUpdateResult> {
  try {
    const parsed = updateArticleSchema.parse(data);
    const user = await requireProjectAccess(parsed.projectId);

    const { articleId, changes } = await updateArticleService(parsed);

    if (changes.length > 0) {
      await logActivity(
        user.id,
        "Article",
        articleId,
        `Updated: ${changes.join(", ")}`
      );
    }

    return ok({ articleId });
  } catch (error: unknown) {
    console.error("Update Article Error:", error);
    const message = error instanceof Error ? error.message : String(error);
    return fail(message);
  }
}


export async function bulkUpdateArticles(
  data: BulkUpdateArticleInput
): Promise<BulkUpdateResult> {
  try {
    const parsed = bulkUpdateArticleSchema.parse(data);
    const user = await requireProjectAccess(parsed.projectId);

    const updatedCount = await bulkUpdateService(parsed);

    await logActivity(
      user.id,
      "ArticleBulk",
      parsed.projectId,
      `Bulk updated ${parsed.articleIds.length} articles`
    );

    return ok({ updatedCount });
  } catch (error: unknown) {
    console.error("Bulk Update Error:", error);
    const message = error instanceof Error ? error.message : String(error);
    return fail(message);
  }
}
