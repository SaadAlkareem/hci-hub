'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@/lib/hooks/useUser'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { ProjectDashboard } from '@/components/features/projects'
import { useProjects } from '@/lib/hooks/use-projects'

export default function DashboardPage() {
  const router = useRouter()
  const { user, profile, loading } = useUser()
  const { data, isLoading: projectsLoading } = useProjects()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Logged out successfully')
    router.push('/auth/login')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">HCI Hub</h1>
            <p className="text-sm text-muted-foreground">
              Hello, {profile.full_name}!
            </p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <ProjectDashboard
          projects={data?.projects || []}
          isLoading={projectsLoading}
          onCreateProject={() => toast.info('Create project form coming in Task 6!')}
          onEditProject={(project) => toast.info(`Edit ${project.name} - Coming in Task 6!`)}
          onDeleteProject={(project) => toast.info(`Delete ${project.name} - Coming in Task 6!`)}
          onViewProject={(project) => toast.info(`View ${project.name} details - Coming in Task 6!`)}
        />
      </main>
    </div>
  )
}
