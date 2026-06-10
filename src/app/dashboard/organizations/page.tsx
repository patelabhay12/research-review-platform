import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { Building2, Users } from "lucide-react"

export default async function OrganizationsPage() {
  const session = await auth()
  
  const organizations = await prisma.organization.findMany({
    where: {
      members: {
        some: { userId: session?.user?.id }
      }
    },
    include: {
      _count: {
        select: { projects: true, members: true }
      }
    }
  })

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Your Organizations</h1>
        <p className="mt-2 text-slate-500">Manage the organizations you belong to.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {organizations.map(org => (
          <div key={org.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-slate-900">{org.name}</h3>
                <p className="text-sm text-slate-500">Organization</p>
              </div>
            </div>
            
            <div className="mt-auto pt-4 border-t border-slate-100 flex gap-6">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="font-medium">{org._count.projects}</span> Projects
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Users className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{org._count.members}</span> Members
              </div>
            </div>
          </div>
        ))}

        {organizations.length === 0 && (
          <div className="col-span-full p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
            <h3 className="text-lg font-medium text-slate-900">No Organizations Found</h3>
            <p className="text-slate-500 mt-1">You are not a member of any organization.</p>
          </div>
        )}
      </div>
    </div>
  )
}
