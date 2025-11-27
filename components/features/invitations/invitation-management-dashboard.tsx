'use client'

import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { useInvitations, useInvitationLinks } from '@/lib/hooks/invitations'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PendingInvitationsList } from './pending-invitations-list'
import { ActiveLinksList } from './active-links-list'

interface InvitationManagementDashboardProps {
  projectId: string
  onInviteClick?: () => void
}

export function InvitationManagementDashboard({
  projectId,
  onInviteClick,
}: InvitationManagementDashboardProps) {
  const [activeTab, setActiveTab] = useState('invitations')
  const { data: invitations } = useInvitations(projectId)
  const { data: links } = useInvitationLinks(projectId)

  const invitationsCount = invitations?.length || 0
  const linksCount = links?.length || 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Team Invitations</CardTitle>
            <CardDescription>
              Manage email invitations and shareable invitation links
            </CardDescription>
          </div>
          <Button onClick={onInviteClick}>
            <UserPlus className="h-4 w-4 mr-2" />
            Invite Team Member
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="invitations">
              Email Invitations {invitationsCount > 0 && `(${invitationsCount})`}
            </TabsTrigger>
            <TabsTrigger value="links">
              Invitation Links {linksCount > 0 && `(${linksCount})`}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="invitations" className="mt-6">
            <PendingInvitationsList projectId={projectId} />
          </TabsContent>
          <TabsContent value="links" className="mt-6">
            <ActiveLinksList projectId={projectId} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
