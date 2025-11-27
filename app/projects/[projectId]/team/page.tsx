"use client"

import { useState, useEffect } from "react"

import { createClient } from "@/lib/supabase/client"
import { useCurrentProject } from "@/lib/contexts/ProjectContext"
import { TeamMembersList } from "@/components/features/projects"
import { InvitationManagementDashboard } from "@/components/features/invitations"
import { InvitationFormDialog } from "@/components/invitations/invitation-form-dialog"
import { useToast } from "@/hooks/use-toast"
import { useProjectMembers, useUpdateMemberRole, useRemoveProjectMember } from "@/lib/hooks/use-project-members"

import type { MemberRole } from "@/lib/types/database"

export default function TeamPage() {
  const { project, isLoading: projectLoading } = useCurrentProject()
  const { toast } = useToast()

  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [showInviteDialog, setShowInviteDialog] = useState(false)

  // Fetch team members with React Query (no polling!)
  const { data: members = [], isLoading: membersLoading } = useProjectMembers(project?.id || '')

  // Mutations
  const updateRoleMutation = useUpdateMemberRole()
  const removeMemberMutation = useRemoveProjectMember()

  // Fetch current user
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        setCurrentUserId(user?.id || null)
      } catch (error) {
        console.error('Error fetching current user:', error)
      }
    }
    fetchCurrentUser()
  }, [])

  const handleRoleChange = async (memberId: string, newRole: MemberRole) => {
    if (!project) return

    // Find the member to get their user_id
    const member = members.find(m => m.id === memberId)
    if (!member) return

    try {
      await updateRoleMutation.mutateAsync({
        projectId: project.id,
        userId: member.user_id,
        role: newRole,
      })

      toast({
        title: "Success",
        description: "Member role updated successfully",
      })
    } catch (error) {
      console.error('Error updating role:', error)
      toast({
        title: "Error",
        description: "Failed to update member role",
        variant: "destructive",
      })
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!project) return

    // Find the member to get their user_id
    const member = members.find(m => m.id === memberId)
    if (!member) return

    if (!confirm('Are you sure you want to remove this member from the project?')) {
      return
    }

    try {
      await removeMemberMutation.mutateAsync({
        projectId: project.id,
        userId: member.user_id,
      })

      toast({
        title: "Success",
        description: "Member removed from project",
      })
    } catch (error) {
      console.error('Error removing member:', error)
      toast({
        title: "Error",
        description: "Failed to remove member",
        variant: "destructive",
      })
    }
  }

  if (projectLoading || !project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!currentUserId) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading user...</p>
      </div>
    )
  }

  const isOwner = currentUserId === project.user_id

  return (
    <div className="h-full overflow-auto">
      <div className="container max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Team Members</h1>
            <p className="text-muted-foreground mt-2">
              Manage team members and their roles for {project.name}
            </p>
          </div>
        </div>

        {/* Team Members List */}
        <TeamMembersList
          members={members}
          currentUserId={currentUserId}
          projectOwnerId={project.user_id}
          isLoading={membersLoading}
          onRoleChange={isOwner ? handleRoleChange : undefined}
          onRemoveMember={isOwner ? handleRemoveMember : undefined}
        />

        {/* Invitation Management - Only show for project owners */}
        {isOwner && (
          <div className="mt-8">
            <InvitationManagementDashboard
              projectId={project.id}
              onInviteClick={() => setShowInviteDialog(true)}
            />
          </div>
        )}

        {/* Invitation Form Dialog */}
        <InvitationFormDialog
          projectId={project.id}
          open={showInviteDialog}
          onOpenChange={setShowInviteDialog}
        />
      </div>
    </div>
  )
}
