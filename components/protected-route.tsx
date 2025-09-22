import type React from "react"
import { redirect } from "next/navigation"
import { requireAuth, hasRole } from "@/lib/auth"
import type { UserRole } from "@/lib/types"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: UserRole[]
  organizationId?: string
}

export async function ProtectedRoute({ children, requiredRoles, organizationId }: ProtectedRouteProps) {
  await requireAuth()

  if (requiredRoles && organizationId) {
    const hasRequiredRole = await hasRole(organizationId, requiredRoles)
    if (!hasRequiredRole) {
      redirect("/unauthorized")
    }
  }

  return <>{children}</>
}
