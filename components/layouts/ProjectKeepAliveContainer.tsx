'use client'

import { usePathname } from 'next/navigation'
import { useCurrentProject } from '@/lib/contexts/ProjectContext'
import { useState, useEffect, lazy, Suspense } from 'react'

// Lazy load each page component for better initial load performance
const DashboardContent = lazy(() => import('./keep-alive-pages/DashboardContent'))
const TeamContent = lazy(() => import('./keep-alive-pages/TeamContent'))
const PersonasContent = lazy(() => import('./keep-alive-pages/PersonasContent'))
const UserStoriesContent = lazy(() => import('./keep-alive-pages/UserStoriesContent'))
const JourneyMapsContent = lazy(() => import('./keep-alive-pages/JourneyMapsContent'))
const MockupsContent = lazy(() => import('./keep-alive-pages/MockupsContent'))
const WireframesContent = lazy(() => import('./keep-alive-pages/WireframesContent'))

// Tab identifiers
type TabId = 'dashboard' | 'team' | 'personas' | 'user-stories' | 'user-journey-maps' | 'mockups' | 'wireframes'

// Map pathname to tab id
function getTabFromPathname(pathname: string, projectId: string): TabId | null {
  const basePath = `/projects/${projectId}`

  if (pathname === `${basePath}/dashboard`) return 'dashboard'
  if (pathname === `${basePath}/team`) return 'team'
  if (pathname === `${basePath}/personas`) return 'personas'
  if (pathname === `${basePath}/user-stories`) return 'user-stories'
  if (pathname === `${basePath}/user-journey-maps`) return 'user-journey-maps'
  if (pathname === `${basePath}/mockups`) return 'mockups'
  if (pathname === `${basePath}/wireframes`) return 'wireframes'

  return null
}

// Loading fallback component
function TabLoading() {
  return (
    <div className="flex items-center justify-center h-full">
      <p className="text-muted-foreground">Loading...</p>
    </div>
  )
}

interface ProjectKeepAliveContainerProps {
  children: React.ReactNode
}

export function ProjectKeepAliveContainer({ children }: ProjectKeepAliveContainerProps) {
  const pathname = usePathname()
  const { project } = useCurrentProject()
  const projectId = project?.id || ''

  // Track which tabs have been visited (lazy mount)
  const [mountedTabs, setMountedTabs] = useState<Set<TabId>>(new Set())

  // Get current tab from pathname
  const currentTab = getTabFromPathname(pathname, projectId)

  // Mount tab when first visited
  useEffect(() => {
    if (currentTab && !mountedTabs.has(currentTab)) {
      setMountedTabs(prev => new Set(prev).add(currentTab))
    }
  }, [currentTab, mountedTabs])

  // If we're on a detail page (personas/[id], etc.), render children normally
  // Keep-Alive only applies to main tab pages
  if (!currentTab) {
    return <>{children}</>
  }

  // Render all mounted tabs, show only the active one
  return (
    <>
      {/* Dashboard */}
      {mountedTabs.has('dashboard') && (
        <div className={currentTab === 'dashboard' ? 'block h-full' : 'hidden'}>
          <Suspense fallback={<TabLoading />}>
            <DashboardContent />
          </Suspense>
        </div>
      )}

      {/* Team */}
      {mountedTabs.has('team') && (
        <div className={currentTab === 'team' ? 'block h-full' : 'hidden'}>
          <Suspense fallback={<TabLoading />}>
            <TeamContent />
          </Suspense>
        </div>
      )}

      {/* Personas */}
      {mountedTabs.has('personas') && (
        <div className={currentTab === 'personas' ? 'block h-full' : 'hidden'}>
          <Suspense fallback={<TabLoading />}>
            <PersonasContent />
          </Suspense>
        </div>
      )}

      {/* User Stories */}
      {mountedTabs.has('user-stories') && (
        <div className={currentTab === 'user-stories' ? 'block h-full' : 'hidden'}>
          <Suspense fallback={<TabLoading />}>
            <UserStoriesContent />
          </Suspense>
        </div>
      )}

      {/* Journey Maps */}
      {mountedTabs.has('user-journey-maps') && (
        <div className={currentTab === 'user-journey-maps' ? 'block h-full' : 'hidden'}>
          <Suspense fallback={<TabLoading />}>
            <JourneyMapsContent />
          </Suspense>
        </div>
      )}

      {/* Mockups */}
      {mountedTabs.has('mockups') && (
        <div className={currentTab === 'mockups' ? 'block h-full' : 'hidden'}>
          <Suspense fallback={<TabLoading />}>
            <MockupsContent />
          </Suspense>
        </div>
      )}

      {/* Wireframes */}
      {mountedTabs.has('wireframes') && (
        <div className={currentTab === 'wireframes' ? 'block h-full' : 'hidden'}>
          <Suspense fallback={<TabLoading />}>
            <WireframesContent />
          </Suspense>
        </div>
      )}
    </>
  )
}
