"use client"

import { Mail, Link as LinkIcon, UserPlus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { InvitationSource } from "@/lib/types/database"

interface InvitationSourceBadgeProps {
  source?: InvitationSource | null
  className?: string
}

export function InvitationSourceBadge({ source, className }: InvitationSourceBadgeProps) {
  if (!source) {
    return null
  }

  const config = {
    email: {
      icon: Mail,
      label: 'Email',
      variant: 'default' as const,
      className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800'
    },
    link: {
      icon: LinkIcon,
      label: 'Link',
      variant: 'default' as const,
      className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200 dark:border-green-800'
    },
    direct: {
      icon: UserPlus,
      label: 'Direct',
      variant: 'secondary' as const,
      className: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
    }
  }

  const { icon: Icon, label, variant, className: colorClass } = config[source]

  return (
    <Badge variant={variant} className={`gap-1 ${colorClass} ${className || ''}`}>
      <Icon className="h-3 w-3" />
      <span className="text-xs">{label}</span>
    </Badge>
  )
}
