'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCurrentProject } from '@/lib/contexts/ProjectContext'
import { useUserStories, useCreateUserStory } from '@/lib/hooks/use-user-stories'
import { UserStoriesList } from '@/components/features/user-stories'
import { UserStoryForm } from '@/components/features/user-stories'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { UserStory } from '@/lib/types/database'

export default function UserStoriesPage() {
  const router = useRouter()
  const { project, isLoading: projectLoading } = useCurrentProject()
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [sortBy, setSortBy] = useState<'created_at' | 'updated_at' | 'priority' | 'status' | 'title'>('created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const {
    data: paginatedData,
    isLoading: storiesLoading,
    isError,
    refetch,
  } = useUserStories(project?.id || '', {
    sort: sortBy,
    order: sortOrder,
  }, {
    enabled: !!project?.id,
  })

  const userStories = paginatedData?.items || []

  const createMutation = useCreateUserStory(project?.id || '')

  if (projectLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    )
  }

  const handleCreateStory = () => {
    setShowCreateDialog(true)
  }

  const handleStoryClick = (story: UserStory) => {
    router.push(`/projects/${project.id}/user-stories/${story.id}`)
  }

  const handleSortChange = (sort: string, order: string) => {
    setSortBy(sort as typeof sortBy)
    setSortOrder(order as 'asc' | 'desc')
  }

  const handleCreateSubmit = async (values: Partial<UserStory>) => {
    // Transform the values to match CreateUserStoryInput
    const createInput = {
      title: values.title!,
      user_role: values.user_role!,
      action: values.action!,
      benefit: values.benefit!,
      acceptance_criteria: values.acceptance_criteria || [],
      priority: values.priority || 'medium',
      status: values.status || 'backlog',
      story_points: values.story_points || null,
    }
    await createMutation.mutateAsync(createInput)
    setShowCreateDialog(false)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <UserStoriesList
        projectId={project.id}
        stories={userStories}
        isLoading={storiesLoading}
        isError={isError}
        onRetry={refetch}
        onCreateStory={handleCreateStory}
        onStoryClick={handleStoryClick}
        onSortChange={handleSortChange}
      />

      {/* Create User Story Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New User Story</DialogTitle>
            <DialogDescription>
              Add a new user story to your project following the standard format.
            </DialogDescription>
          </DialogHeader>
          <UserStoryForm
            onSubmit={handleCreateSubmit}
            isSubmitting={createMutation.isPending}
            submitLabel="Create User Story"
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
