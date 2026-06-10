import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { LogOut } from "lucide-react"
import { Sidebar } from "@/components/sidebar"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/login")
  }

  const userProjects = await prisma.project.findMany({
    where: { members: { some: { userId: session.user.id } } },
    include: { organization: true },
    orderBy: { updatedAt: 'desc' }
  })

  const userOrgs = await prisma.organization.findMany({
    where: { members: { some: { userId: session.user.id } } }
  })

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar Navigation */}
      <Sidebar userProjects={userProjects} session={{ user: { name: session.user.name, email: session.user.email } }} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Placeholder (optional per page, or global) */}
        <header className="h-16 flex-none bg-white border-b border-slate-200 flex items-center px-8 z-10 sticky top-0 shadow-sm">
          {/* Breadcrumbs or page title could go here */}
          <div className="flex-1" />
          <Link href="/api/auth/signout" className="text-sm font-medium text-slate-500 hover:text-slate-900 flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Sign Out
          </Link>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
