"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"
import type { UserRole } from "@/lib/types"

interface InviteUsersProps {
  organizationId: string
}

export function InviteUsers({ organizationId }: InviteUsersProps) {
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<UserRole>("employee")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const router = useRouter()

  const inviteUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    const supabase = createClient()

    try {
      // First, check if user exists
      const { data: existingProfile } = await supabase.from("profiles").select("id").eq("email", email).single()

      if (!existingProfile) {
        setMessage({
          type: "error",
          text: "User with this email doesn't exist. They need to sign up first.",
        })
        setLoading(false)
        return
      }

      // Check if user is already a member
      const { data: existingMembership } = await supabase
        .from("organization_memberships")
        .select("id")
        .eq("user_id", existingProfile.id)
        .eq("organization_id", organizationId)
        .single()

      if (existingMembership) {
        setMessage({
          type: "error",
          text: "User is already a member of this organization.",
        })
        setLoading(false)
        return
      }

      // Add user to organization
      const { error } = await supabase.from("organization_memberships").insert({
        user_id: existingProfile.id,
        organization_id: organizationId,
        role: role,
      })

      if (error) throw error

      setMessage({
        type: "success",
        text: "User successfully added to the organization!",
      })
      setEmail("")
      setRole("employee")
      router.refresh()
    } catch (error) {
      console.error("Error inviting user:", error)
      setMessage({
        type: "error",
        text: "Failed to invite user. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite Users</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={inviteUser} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Select value={role} onValueChange={(value: UserRole) => setRole(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Employee</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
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
            {loading ? "Inviting..." : "Invite User"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
