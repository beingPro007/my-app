import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RoleBadge } from "./role-badge"
import Link from "next/link"
import type { OrganizationMembership } from "@/lib/types"

interface OrganizationMembershipsProps {
  memberships: OrganizationMembership[]
}

export function OrganizationMemberships({ memberships }: OrganizationMembershipsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Organizations</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {memberships.map((membership) => (
            <div key={membership.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <p className="font-medium">{membership.organization?.name}</p>
                <p className="text-sm text-muted-foreground">{membership.organization?.tenant?.name}</p>
                <p className="text-xs text-muted-foreground">
                  Member since {new Date(membership.created_at).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <RoleBadge role={membership.role} />
                <Button asChild size="sm" variant="outline">
                  <Link href={`/organizations/${membership.organization_id}`}>View</Link>
                </Button>
              </div>
            </div>
          ))}

          {memberships.length === 0 && (
            <p className="text-muted-foreground text-center py-8">You are not a member of any organizations yet.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
