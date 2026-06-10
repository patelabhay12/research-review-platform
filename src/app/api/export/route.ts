import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 })

  const searchParams = req.nextUrl.searchParams
  const projectId = searchParams.get("projectId")
  const type = searchParams.get("type") || "all"

  if (!projectId) return new NextResponse("Project ID required", { status: 400 })

  const member = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } }
  })

  if (!member) return new NextResponse("Forbidden", { status: 403 })

  const whereClause: any = { projectId }
  if (type === "included") {
    whereClause.reviewStatus = "INCLUDED"
  }

  const articles = await prisma.article.findMany({
    where: whereClause,
    include: { tags: { include: { tag: true } } },
    orderBy: { createdAt: 'desc' }
  })

  
  const headers = [
    "PMID", "DOI", "Title", "Authors", "Journal", "Year", 
    "Status", "Priority", "Notes", "Tags", "Imported At"
  ]

  const escapeCSV = (str: any) => {
    if (str === null || str === undefined) return ""
    const stringified = String(str).replace(/"/g, '""')
    return `"${stringified}"`
  }

  const rows = articles.map(a => [
    escapeCSV(a.pmid),
    escapeCSV(a.doi),
    escapeCSV(a.title),
    escapeCSV(a.authors),
    escapeCSV(a.journalBook),
    escapeCSV(a.publicationYear),
    escapeCSV(a.reviewStatus),
    escapeCSV(a.priority),
    escapeCSV(a.reviewerNotes),
    escapeCSV(a.tags.map(t => t.tag.name).join(", ")),
    escapeCSV(a.importedAt.toISOString())
  ].join(","))

  const csv = [headers.join(","), ...rows].join("\n")

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="export-${type}-${projectId}.csv"`
    }
  })
}
