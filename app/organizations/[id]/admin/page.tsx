import { getOrganizationById, getOrganizationMembers } from "@/lib/organizations"
import { requireAuth, requireRole } from "@/lib/auth"
import { DashboardLayout } from "@/components/dashboard-layout"
import { AdminTabs } from "@/components/admin-tabs"
import { notFound } from "next/navigation"

interface AdminPageProps {
  params: Promise<{ id: string }>
}

export default async function AdminPage({ params }: AdminPageProps) {
  await requireAuth()
  const { id } = await params

  await requireRole(id, ["admin"])

  const [organization, members] = await Promise.all([getOrganizationById(id), getOrganizationMembers(id)])

  if (!organization) {
    notFound()
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage {organization.name} organization</p>
        </div>

        <AdminTabs organization={organization} members={members} />
      </div>
    </DashboardLayout>
  )
}
