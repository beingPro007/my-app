"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { UserRole } from "@/lib/types"

interface RoleGuardProps {
  children: React.ReactNode
  allowedRoles: UserRole[]
  organizationId: string
  fallback?: React.ReactNode
}

export function RoleGuard({ children, allowedRoles, organizationId, fallback = null }: RoleGuardProps) {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null)

  useEffect(() => {
    async function checkAccess() {
      const supabase = createClient()

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        setHasAccess(false)
        return
      }

      const { data: membership, error } = await supabase
        .from("organization_memberships")
        .select("role")
        .eq("user_id", user.id)
        .eq("organization_id", organizationId)
        .single()

      if (error || !membership) {
        setHasAccess(false)
        return
      }

      setHasAccess(allowedRoles.includes(membership.role as UserRole))
    }

    checkAccess()
  }, [allowedRoles, organizationId])

  if (hasAccess === null) {
    return <div className="animate-pulse bg-muted h-4 w-full rounded" />
  }

  if (!hasAccess) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
