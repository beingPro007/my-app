import { getOrganizationById, getOrganizationMembers } from "@/lib/organizations"
import { requireAuth, requireRole } from "@/lib/auth"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RoleBadge } from "@/components/role-badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"

interface ManagePageProps {
  params: Promise<{ id: string }>
}

export default async function ManagePage({ params }: ManagePageProps) {
  await requireAuth()
  const { id } = await params

  await requireRole(id, ["admin", "manager"])

  const [organization, members] = await Promise.all([getOrganizationById(id), getOrganizationMembers(id)])

  if (!organization) {
    notFound()
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage {organization.name}</h1>
            <p className="text-muted-foreground">Organization management and member overview</p>
          </div>
          <Button asChild>
            <Link href={`/organizations/${id}/admin`}>Admin Panel</Link>
          </Button>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Organization Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div>
                  <p className="text-sm font-medium">Organization Name</p>
                  <p className="text-muted-foreground">{organization.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Tenant</p>
                  <p className="text-muted-foreground">{organization.tenant?.name || "Unknown"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Total Members</p>
                  <p className="text-muted-foreground">{members.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {members.slice(0, 5).map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">
                        {member.profile?.first_name} {member.profile?.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">{member.profile?.email}</p>
                    </div>
                    <RoleBadge role={member.role} />
                  </div>
                ))}

                {members.length > 5 && (
                  <div className="text-center pt-4">
                    <Button asChild variant="outline">
                      <Link href={`/organizations/${id}/admin`}>View All Members</Link>
                    </Button>
                  </div>
                )}

                {members.length === 0 && <p className="text-muted-foreground text-center py-8">No members found.</p>}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
