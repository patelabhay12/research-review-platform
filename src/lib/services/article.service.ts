import { prisma } from "@/lib/prisma";
import type { UpdateArticleInput, BulkUpdateArticleInput } from "@/lib/schemas";


export async function getProjectArticlesWithTags(projectId: string) {
  const articles = await prisma.article.findMany({
    where: { projectId },
    include: {
      tags: {
        include: { tag: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return articles.map((article) => ({
    ...article,
    tags: article.tags.map((t) => t.tag),
  }));
}


export async function getAllTags() {
  return prisma.tag.findMany({ orderBy: { name: "asc" } });
}


export async function updateArticle(
  input: UpdateArticleInput
): Promise<{ articleId: string; changes: string[] }> {
  const article = await prisma.article.findUnique({
    where: { id: input.articleId, projectId: input.projectId },
  });

  if (!article) {
    throw new Error("Article not found in this project.");
  }

  if (input.tagIds !== undefined) {
    await prisma.articleTag.deleteMany({
      where: { articleId: input.articleId },
    });

    if (input.tagIds.length > 0) {
      await prisma.articleTag.createMany({
        data: input.tagIds.map((tagId) => ({
          articleId: input.articleId,
          tagId,
        })),
      });
    }
  }


  const updateData: Record<string, unknown> = {};
  if (input.reviewStatus) updateData.reviewStatus = input.reviewStatus;
  if (input.priority !== undefined) updateData.priority = input.priority;
  if (input.reviewerNotes !== undefined)
    updateData.reviewerNotes = input.reviewerNotes;

  await prisma.article.update({
    where: { id: input.articleId },
    data: updateData,
  });


  const changes: string[] = [];
  if (input.reviewStatus && input.reviewStatus !== article.reviewStatus)
    changes.push(`Status → ${input.reviewStatus}`);
  if (input.priority !== undefined && input.priority !== article.priority)
    changes.push("Priority changed");
  if (
    input.reviewerNotes !== undefined &&
    input.reviewerNotes !== article.reviewerNotes
  )
    changes.push("Notes updated");
  if (input.tagIds !== undefined) changes.push("Tags updated");

  return { articleId: input.articleId, changes };
}

export async function bulkUpdateArticles(
  input: BulkUpdateArticleInput
): Promise<number> {
  const updateData: Record<string, unknown> = {};
  if (input.reviewStatus) updateData.reviewStatus = input.reviewStatus;
  if (input.priority !== undefined) updateData.priority = input.priority;

  const result = await prisma.article.updateMany({
    where: {
      id: { in: input.articleIds },
      projectId: input.projectId,
    },
    data: updateData,
  });

  return result.count;
}
