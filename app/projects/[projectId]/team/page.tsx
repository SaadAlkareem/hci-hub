"use client"

import { useState, useEffect } from "react"
import { UserPlus } from "lucide-react"

import { createClient } from "@/lib/supabase/client"
import { useCurrentProject } from "@/lib/contexts/ProjectContext"
import { TeamMembersList } from "@/components/features/projects"
import { InvitationManagementDashboard } from "@/components/features/invitations"
import { InvitationFormDialog } from "@/components/invitations"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

import type { ProjectMemberWithProfile, MemberRole } from "@/lib/types/database"

export default function TeamPage() {
  const { project, isLoading: projectLoading } = useCurrentProject()
  const { toast } = useToast()

  const [members, setMembers] = useState<ProjectMemberWithProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [showInviteDialog, setShowInviteDialog] = useState(false)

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

  // Fetch team members
  useEffect(() => {
    if (!project) return

    const fetchMembers = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`/api/projects/${project.id}/members`)

        if (!response.ok) {
          throw new Error('Failed to fetch members')
        }

        const data = await response.json()
        setMembers(data.members || [])
      } catch (error) {
        console.error('Error fetching members:', error)
        toast({
          title: "Error",
          description: "Failed to load team members",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchMembers()
  }, [project, toast])

  const handleRoleChange = async (memberId: string, newRole: MemberRole) => {
    if (!project) return

    // Find the member to get their user_id
    const member = members.find(m => m.id === memberId)
    if (!member) return

    try {
      const response = await fetch(`/api/projects/${project.id}/members/${member.user_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })

      if (!response.ok) {
        throw new Error('Failed to update role')
      }

      // Update local state
      setMembers(prevMembers =>
        prevMembers.map(m =>
          m.id === memberId ? { ...m, role: newRole } : m
        )
      )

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
      const response = await fetch(`/api/projects/${project.id}/members/${member.user_id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to remove member')
      }

      // Update local state
      setMembers(prevMembers => prevMembers.filter(m => m.id !== memberId))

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
          {isOwner && (
            <Button onClick={() => setShowInviteDialog(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Members
            </Button>
          )}
        </div>

        {/* Team Members List */}
        <TeamMembersList
          members={members}
          currentUserId={currentUserId}
          projectOwnerId={project.user_id}
          isLoading={isLoading}
          onRoleChange={isOwner ? handleRoleChange : undefined}
          onRemoveMember={isOwner ? handleRemoveMember : undefined}
        />

        {/* Invitation Management Dashboard */}
        {isOwner && (
          <div className="mt-8">
            <InvitationManagementDashboard
              projectId={project.id}
              onInviteClick={() => setShowInviteDialog(true)}
            />
          </div>
        )}

        {/* Invitation Dialog */}
        <InvitationFormDialog
          projectId={project.id}
          open={showInviteDialog}
          onOpenChange={setShowInviteDialog}
        />
      </div>
    </div>
  )
}
