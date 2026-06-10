"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, LayoutDashboard, FolderKanban, Building2, ChevronLeft, ChevronRight } from "lucide-react"

export interface SidebarProject {
  id: string;
  name: string;
}

export interface SidebarSession {
  user: {
    name?: string | null;
    email?: string | null;
  }
}

export function Sidebar({ userProjects, session }: { userProjects: SidebarProject[]; session: SidebarSession }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <aside 
      className={`${isCollapsed ? 'w-20' : 'w-64'} flex-none bg-white border-r border-slate-200 flex flex-col z-20 transition-all duration-300 ease-in-out relative`}
    >
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:border-indigo-600 transition-colors z-30 shadow-sm cursor-pointer"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      <div className="h-16 flex items-center px-6 border-b border-slate-200 flex-shrink-0">
        <div className="flex items-center gap-2 text-indigo-600 w-full overflow-hidden">
          <BookOpen className="w-6 h-6 flex-shrink-0" />
          <span className={`font-bold text-xl tracking-tight text-slate-900 transition-opacity duration-300 whitespace-nowrap ${isCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
            EasySLR
          </span>
        </div>
      </div>

      <div className="flex-1 py-4 px-3 space-y-6 overflow-hidden hover:overflow-y-auto">
        {/* Main Links */}
        <div className="space-y-1">
          <Link href="/dashboard" className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${pathname === '/dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`} title="Dashboard">
            <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
            <span className={`whitespace-nowrap transition-opacity duration-300 ${isCollapsed ? 'opacity-0 hidden' : 'opacity-100'}`}>Dashboard</span>
          </Link>
          <Link href="/dashboard/organizations" className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${pathname?.includes('/organizations') ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`} title="Organizations">
            <Building2 className={`w-5 h-5 flex-shrink-0 ${pathname?.includes('/organizations') ? 'text-indigo-600' : 'text-slate-400'}`} />
            <span className={`whitespace-nowrap transition-opacity duration-300 ${isCollapsed ? 'opacity-0 hidden' : 'opacity-100'}`}>Organizations</span>
          </Link>
        </div>

        {/* Projects List */}
        <div>
          <h3 className={`px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 whitespace-nowrap transition-opacity duration-300 ${isCollapsed ? 'opacity-0 hidden' : 'opacity-100'}`}>
            Your Projects
          </h3>
          <div className="space-y-1">
            {userProjects.length > 0 ? (
              userProjects.map((project) => {
                const isActive = pathname?.includes(`/projects/${project.id}`)
                return (
                  <Link 
                    key={project.id} 
                    href={`/dashboard/projects/${project.id}`} 
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md group transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`}
                    title={project.name}
                  >
                    <FolderKanban className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`} />
                    <span className={`truncate transition-opacity duration-300 ${isCollapsed ? 'opacity-0 hidden' : 'opacity-100'}`}>{project.name}</span>
                  </Link>
                )
              })
            ) : (
              <p className={`px-3 text-sm text-slate-400 italic whitespace-nowrap transition-opacity duration-300 ${isCollapsed ? 'opacity-0 hidden' : 'opacity-100'}`}>No projects found.</p>
            )}
          </div>
        </div>
      </div>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex-shrink-0">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium border border-indigo-200 flex-shrink-0 cursor-help" title={session.user.email ?? undefined}>
            {session.user.name?.[0]?.toUpperCase() || session.user.email?.[0]?.toUpperCase() || "?"}
          </div>
          <div className={`overflow-hidden transition-opacity duration-300 ${isCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
            <p className="text-sm font-semibold text-slate-900 truncate">{session.user.name || "User"}</p>
            <p className="text-xs text-slate-500 truncate">{session.user.email}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
