'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, FileText } from 'lucide-react'
import { useCurrentProject } from '@/lib/contexts/ProjectContext'

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export function ProjectSidebar() {
  const { project, isLoading } = useCurrentProject()
  const pathname = usePathname()

  if (!project) return null

  const projectId = project.id

  const navItems: NavItem[] = [
    {
      name: 'Dashboard',
      href: `/projects/${projectId}/dashboard`,
      icon: LayoutDashboard,
    },
    {
      name: 'Personas',
      href: `/projects/${projectId}/personas`,
      icon: Users,
    },
    {
      name: 'User Stories',
      href: `/projects/${projectId}/user-stories`,
      icon: FileText,
    },
  ]

  return (
    <aside className="w-64 border-r bg-background h-full flex flex-col">
      {/* Project Header */}
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold truncate">
          {isLoading ? 'Loading...' : project.name}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {project.current_phase.replace(/_/g, ' ')}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive
                  ? 'bg-secondary text-secondary-foreground'
                  : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
