'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { UserJourneyMapForm } from './UserJourneyMapForm'

interface UserJourneyMapFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
}

export function UserJourneyMapFormDialog({
  open,
  onOpenChange,
  projectId,
}: UserJourneyMapFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create User Journey Map</DialogTitle>
          <DialogDescription>
            Create a new user journey map to visualize the user experience across different stages.
            Choose a template to get started quickly.
          </DialogDescription>
        </DialogHeader>
        <UserJourneyMapForm
          projectId={projectId}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
