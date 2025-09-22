"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MembersManagement } from "./members-management"
import { OrganizationSettings } from "./organization-settings"
import { InviteUsers } from "./invite-users"
import type { Organization, OrganizationMembership } from "@/lib/types"

interface AdminTabsProps {
  organization: Organization
  members: OrganizationMembership[]
}

export function AdminTabs({ organization, members }: AdminTabsProps) {
  return (
    <Tabs defaultValue="members" className="space-y-4">
      <TabsList>
        <TabsTrigger value="members">Members</TabsTrigger>
        <TabsTrigger value="invite">Invite Users</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>

      <TabsContent value="members" className="space-y-4">
        <MembersManagement organizationId={organization.id} members={members} />
      </TabsContent>

      <TabsContent value="invite" className="space-y-4">
        <InviteUsers organizationId={organization.id} />
      </TabsContent>

      <TabsContent value="settings" className="space-y-4">
        <OrganizationSettings organization={organization} />
      </TabsContent>
    </Tabs>
  )
}
