import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { requireProjectAccess } from "@/lib/dal"
import Link from "next/link"
import { FileText, CheckCircle2, XCircle, HelpCircle, Activity, UploadCloud } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ReviewChart } from "@/components/review-chart"

export default async function ProjectDashboardPage({ params }: { params: Promise<{ projectId: string }> }) {
  const resolvedParams = await params;
  const projectId = resolvedParams.projectId;
  
  await requireProjectAccess(projectId)

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      organization: true,
      _count: {
        select: { articles: true }
      }
    }
  })

  if (!project) redirect("/dashboard")

  const pendingCount = await prisma.article.count({ where: { projectId: project.id, reviewStatus: 'PENDING' } })
  const includedCount = await prisma.article.count({ where: { projectId: project.id, reviewStatus: 'INCLUDED' } })
  const excludedCount = await prisma.article.count({ where: { projectId: project.id, reviewStatus: 'EXCLUDED' } })
  const maybeCount = await prisma.article.count({ where: { projectId: project.id, reviewStatus: 'MAYBE' } })

  const recentActivity = await prisma.activityLog.findMany({
    where: { entityType: 'Article' },
    orderBy: { timestamp: 'desc' },
    take: 5,
    include: { user: true }
  })

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{project.name}</h1>
          <p className="mt-1 text-slate-500">{project.description || "Systematic Review Workspace"}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/projects/${project.id}/import`}>
            <Button variant="outline" className="flex items-center gap-2">
              <UploadCloud className="w-4 h-4" />
              Import Data
            </Button>
          </Link>
          <Link href={`/dashboard/projects/${project.id}/articles`}>
            <Button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700">
              <FileText className="w-4 h-4" />
              View Articles
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="text-slate-500 text-sm font-medium mb-2 flex items-center gap-2"><FileText className="w-4 h-4"/> Total Articles</div>
          <div className="text-3xl font-bold text-slate-900">{project._count.articles}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="text-slate-500 text-sm font-medium mb-2 flex items-center gap-2"><Activity className="w-4 h-4"/> Pending</div>
          <div className="text-3xl font-bold text-slate-900">{pendingCount}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
          <div className="text-emerald-600 text-sm font-medium mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Included</div>
          <div className="text-3xl font-bold text-emerald-700">{includedCount}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-rose-100">
          <div className="text-rose-600 text-sm font-medium mb-2 flex items-center gap-2"><XCircle className="w-4 h-4"/> Excluded</div>
          <div className="text-3xl font-bold text-rose-700">{excludedCount}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-amber-100">
          <div className="text-amber-600 text-sm font-medium mb-2 flex items-center gap-2"><HelpCircle className="w-4 h-4"/> Maybe</div>
          <div className="text-3xl font-bold text-amber-700">{maybeCount}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Review Progress</h3>
          <div className="flex-1 flex items-center justify-center">
            <ReviewChart pending={pendingCount} included={includedCount} excluded={excludedCount} maybe={maybeCount} />
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50">
            <h3 className="text-lg font-semibold text-slate-900">Recent Activity</h3>
          </div>
          <div className="divide-y divide-slate-100 h-[250px] overflow-y-auto">
            {recentActivity.length > 0 ? (
              recentActivity.map(activity => (
                <div key={activity.id} className="p-4 px-6 hover:bg-slate-50 transition-colors flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold shrink-0">
                    {activity.user.name?.[0].toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="text-sm text-slate-900">
                      <span className="font-medium">{activity.user.name}</span> {activity.action}
                    </p>
                    <p className="text-xs text-slate-500">{new Date(activity.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-500 text-sm h-full flex items-center justify-center">No recent activity.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
