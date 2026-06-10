import { prisma } from "@/lib/prisma"
import { requireProjectAccess } from "@/lib/dal"
import { ArticleTable } from "@/components/article-table"
import { redirect } from "next/navigation"

export default async function ProjectArticlesPage({ params }: { params: Promise<{ projectId: string }> }) {
  const resolvedParams = await params;
  const projectId = resolvedParams.projectId;
  const user = await requireProjectAccess(projectId)

  const project = await prisma.project.findUnique({
    where: { id: projectId }
  })

  if (!project) redirect("/dashboard")

  const articles = await prisma.article.findMany({
    where: { projectId: project.id },
    include: {
      tags: {
        include: { tag: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  })


  const shapedArticles = articles.map(article => ({
    ...article,
    reviewStatus: article.reviewStatus as "PENDING" | "INCLUDED" | "EXCLUDED" | "MAYBE",
    priority: article.priority as "LOW" | "MEDIUM" | "HIGH" | null,
    tags: article.tags.map(t => t.tag)
  }))

  const allTags = await prisma.tag.findMany()

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex-none">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Articles</h1>
        <p className="text-sm text-slate-500">Review and organize literature for {project.name}</p>
      </div>
      <div className="flex-1 p-6 overflow-hidden">
        <div className="h-full bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <ArticleTable 
            articles={shapedArticles} 
            projectId={project.id} 
            allTags={allTags}
            userId={user.id}
          />
        </div>
      </div>
    </div>
  )
}
