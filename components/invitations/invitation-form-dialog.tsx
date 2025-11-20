"use client"

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { InviteByEmailForm } from './invite-by-email-form'
import { GenerateInviteLinkForm } from './generate-invite-link-form'

interface InvitationFormDialogProps {
  projectId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function InvitationFormDialog({
  projectId,
  open,
  onOpenChange,
}: InvitationFormDialogProps) {
  const [activeTab, setActiveTab] = useState<'email' | 'link'>('email')

  const handleSuccess = () => {
    // Optionally close dialog on success
    // onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Invite Team Members</DialogTitle>
          <DialogDescription>
            Send an email invitation or generate a shareable link to invite
            people to collaborate on this project.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'email' | 'link')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">Email Invitation</TabsTrigger>
            <TabsTrigger value="link">Invitation Link</TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="mt-6">
            <InviteByEmailForm
              projectId={projectId}
              onSuccess={handleSuccess}
            />
          </TabsContent>

          <TabsContent value="link" className="mt-6">
            <GenerateInviteLinkForm
              projectId={projectId}
              onSuccess={handleSuccess}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
