import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { FolderKanban, Building2, Clock } from "lucide-react"

export default async function DashboardHomePage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/login")
  }

  const projects = await prisma.project.findMany({
    where: { members: { some: { userId: session.user.id } } },
    include: { organization: true },
    orderBy: { updatedAt: 'desc' },
    take: 5
  })

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back, {session.user.name?.split(' ')[0] || "User"}</h1>
        <p className="mt-2 text-slate-500">Here's an overview of your recent systematic literature review projects.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length > 0 ? (
          projects.map((project) => (
            <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform">
                  <FolderKanban className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">{project.name}</h3>
                <div className="flex items-center text-sm text-slate-500 gap-1.5 mb-4">
                  <Building2 className="w-4 h-4" />
                  <span>{project.organization.name}</span>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Last updated {new Date(project.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full bg-white p-12 rounded-2xl shadow-sm border border-slate-200 text-center">
            <h3 className="text-lg font-semibold text-slate-900">No Projects Found</h3>
            <p className="text-sm text-slate-500 mt-2">You aren't assigned to any active projects yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
