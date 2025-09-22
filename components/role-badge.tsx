import { Badge } from "@/components/ui/badge"
import type { UserRole } from "@/lib/types"

interface RoleBadgeProps {
  role: UserRole
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const variants = {
    admin: "destructive",
    manager: "default",
    employee: "secondary",
  } as const

  return (
    <Badge variant={variants[role]} className="capitalize">
      {role}
    </Badge>
  )
}
