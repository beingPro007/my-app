"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RoleBadge } from "./role-badge"
import { useRouter } from "next/navigation"
import type { OrganizationMembership, UserRole } from "@/lib/types"

interface MembersManagementProps {
  organizationId: string
  members: OrganizationMembership[]
}

export function MembersManagement({ organizationId, members: initialMembers }: MembersManagementProps) {
  const [members, setMembers] = useState(initialMembers)
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()

  const updateMemberRole = async (membershipId: string, newRole: UserRole) => {
    setLoading(membershipId)
    const supabase = createClient()

    const { error } = await supabase.from("organization_memberships").update({ role: newRole }).eq("id", membershipId)

    if (error) {
      console.error("Error updating role:", error)
      setLoading(null)
      return
    }

    // Update local state
    setMembers((prev) => prev.map((member) => (member.id === membershipId ? { ...member, role: newRole } : member)))
    setLoading(null)
    router.refresh()
  }

  const removeMember = async (membershipId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return

    setLoading(membershipId)
    const supabase = createClient()

    const { error } = await supabase.from("organization_memberships").delete().eq("id", membershipId)

    if (error) {
      console.error("Error removing member:", error)
      setLoading(null)
      return
    }

    // Update local state
    setMembers((prev) => prev.filter((member) => member.id !== membershipId))
    setLoading(null)
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Members</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {members.map((member) => (
            <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <p className="font-medium">
                  {member.profile?.first_name} {member.profile?.last_name}
                </p>
                <p className="text-sm text-muted-foreground">{member.profile?.email}</p>
              </div>

              <div className="flex items-center gap-3">
                <RoleBadge role={member.role} />

                <Select
                  value={member.role}
                  onValueChange={(newRole: UserRole) => updateMemberRole(member.id, newRole)}
                  disabled={loading === member.id}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => removeMember(member.id)}
                  disabled={loading === member.id}
                >
                  {loading === member.id ? "..." : "Remove"}
                </Button>
              </div>
            </div>
          ))}

          {members.length === 0 && <p className="text-muted-foreground text-center py-8">No members found.</p>}
        </div>
      </CardContent>
    </Card>
  )
}
