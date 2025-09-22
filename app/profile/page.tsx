import { getUserProfile, requireAuth } from "@/lib/auth"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProfileForm } from "@/components/profile-form"
import { AccountSettings } from "@/components/account-settings"
import { OrganizationMemberships } from "@/components/organization-memberships"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { redirect } from "next/navigation"

export default async function ProfilePage() {
  await requireAuth()
  const userProfile = await getUserProfile()

  if (!userProfile) {
    redirect("/auth/login")
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your account settings and preferences</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="organizations">Organizations</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            <ProfileForm profile={userProfile} />
          </TabsContent>

          <TabsContent value="organizations" className="space-y-4">
            <OrganizationMemberships memberships={userProfile.organization_memberships} />
          </TabsContent>

          <TabsContent value="account" className="space-y-4">
            <AccountSettings user={userProfile} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
