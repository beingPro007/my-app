"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import type { Organization } from "@/lib/types"

interface OrganizationSettingsProps {
  organization: Organization
}

export function OrganizationSettings({ organization }: OrganizationSettingsProps) {
  const [name, setName] = useState(organization.name)
  const [slug, setSlug] = useState(organization.slug)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const router = useRouter()

  const updateOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    const supabase = createClient()

    try {
      const { error } = await supabase
        .from("organizations")
        .update({
          name,
          slug,
          updated_at: new Date().toISOString(),
        })
        .eq("id", organization.id)

      if (error) throw error

      setMessage({
        type: "success",
        text: "Organization settings updated successfully!",
      })
      router.refresh()
    } catch (error) {
      console.error("Error updating organization:", error)
      setMessage({
        type: "error",
        text: "Failed to update organization settings. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  const deleteOrganization = async () => {
    if (!confirm("Are you sure you want to delete this organization? This action cannot be undone.")) {
      return
    }

    setLoading(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("organizations").delete().eq("id", organization.id)

      if (error) throw error

      router.push("/dashboard")
    } catch (error) {
      console.error("Error deleting organization:", error)
      setMessage({
        type: "error",
        text: "Failed to delete organization. Please try again.",
      })
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Organization Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={updateOrganization} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Organization Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="slug">Organization Slug</Label>
              <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
              <p className="text-xs text-muted-foreground">Used in URLs and must be unique within the tenant</p>
            </div>

            {message && (
              <div
                className={`p-3 rounded-md text-sm ${
                  message.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {message.text}
              </div>
            )}

            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Deleting an organization will permanently remove all associated data and cannot be undone.
          </p>
          <Button variant="destructive" onClick={deleteOrganization} disabled={loading}>
            {loading ? "Deleting..." : "Delete Organization"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
