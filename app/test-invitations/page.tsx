"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { InvitationFormDialog } from '@/components/invitations'

export default function TestInvitationsPage() {
  const [dialogOpen, setDialogOpen] = useState(false)

  // Use a test project ID - replace with actual project ID in real usage
  const testProjectId = 'test-project-id-123'

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Test Invitation Components</h1>
          <p className="text-slate-500">
            Click the button below to test the invitation dialog components.
          </p>
        </div>

        <Button onClick={() => setDialogOpen(true)}>
          Open Invitation Dialog
        </Button>

        <InvitationFormDialog
          projectId={testProjectId}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        />

        <div className="space-y-4 border rounded-lg p-6 bg-slate-50">
          <h2 className="text-xl font-semibold">Component Features</h2>
          <ul className="list-disc list-inside space-y-2 text-sm text-slate-600">
            <li>Email invitation form with validation</li>
            <li>Role selection (owner, editor, viewer, member)</li>
            <li>Optional personal message (max 500 chars)</li>
            <li>Invitation link generation with expiration</li>
            <li>Copy to clipboard functionality</li>
            <li>Tab-based interface for different invitation methods</li>
            <li>Loading states and error handling</li>
            <li>Success toast notifications</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
