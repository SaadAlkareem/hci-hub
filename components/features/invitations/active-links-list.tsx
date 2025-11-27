'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Copy, Link2, Loader2, Power, PowerOff, Trash2, CheckCircle2 } from 'lucide-react'
import { useInvitationLinks, useUpdateLink, useDeleteLink } from '@/lib/hooks/invitations'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/hooks/use-toast'

interface ActiveLinksListProps {
  projectId: string
}

export function ActiveLinksList({ projectId }: ActiveLinksListProps) {
  const { data: links, isLoading, error } = useInvitationLinks(projectId)
  const updateMutation = useUpdateLink()
  const deleteMutation = useDeleteLink()
  const { toast } = useToast()
  const [linkToDelete, setLinkToDelete] = useState<string | null>(null)
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null)

  const handleCopyLink = async (url: string, linkId: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedLinkId(linkId)
      toast({
        title: 'Link copied',
        description: 'The invitation link has been copied to your clipboard.',
      })
      setTimeout(() => setCopiedLinkId(null), 2000)
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to copy link to clipboard',
        variant: 'destructive',
      })
    }
  }

  const handleToggleActive = async (linkId: string, currentState: boolean) => {
    try {
      await updateMutation.mutateAsync({
        linkId,
        request: { is_active: !currentState },
      })
      toast({
        title: currentState ? 'Link disabled' : 'Link enabled',
        description: currentState
          ? 'The invitation link has been disabled.'
          : 'The invitation link has been enabled.',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update link',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async () => {
    if (!linkToDelete) return

    try {
      await deleteMutation.mutateAsync(linkToDelete)
      toast({
        title: 'Link deleted',
        description: 'The invitation link has been deleted successfully.',
      })
      setLinkToDelete(null)
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete link',
        variant: 'destructive',
      })
    }
  }

  const isExpired = (expiresAt?: string) => {
    if (!expiresAt) return false
    return new Date(expiresAt) < new Date()
  }

  const isMaxedOut = (usageCount: number, maxUses?: number) => {
    if (!maxUses) return false
    return usageCount >= maxUses
  }

  const getLinkStatus = (link: { is_active: boolean; expires_at?: string; usage_count: number; max_uses?: number }) => {
    if (!link.is_active) return { label: 'Disabled', variant: 'destructive' as const }
    if (isExpired(link.expires_at)) return { label: 'Expired', variant: 'outline' as const }
    if (isMaxedOut(link.usage_count, link.max_uses)) return { label: 'Max Uses Reached', variant: 'outline' as const }
    return { label: 'Active', variant: 'default' as const }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-muted-foreground">Failed to load invitation links</p>
      </div>
    )
  }

  if (!links || links.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Link2 className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No invitation links</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          You haven&apos;t created any invitation links yet. Click &quot;Invite Team Member&quot; to create one.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Link</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Expiration</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((link) => {
              const status = getLinkStatus(link)
              return (
                <TableRow key={link.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-2 py-1 rounded max-w-[200px] truncate">
                        {link.invitation_url || `${window.location.origin}/invites/${link.token}`}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleCopyLink(
                            link.invitation_url || `${window.location.origin}/invites/${link.token}`,
                            link.id
                          )
                        }
                      >
                        {copiedLinkId === link.id ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{link.role}</TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell>
                    {link.usage_count} / {link.max_uses || '∞'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {link.expires_at
                      ? format(new Date(link.expires_at), 'MMM d, yyyy')
                      : 'Never'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleActive(link.id, link.is_active)}
                        disabled={updateMutation.isPending}
                        title={link.is_active ? 'Disable link' : 'Enable link'}
                      >
                        {updateMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : link.is_active ? (
                          <PowerOff className="h-4 w-4" />
                        ) : (
                          <Power className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLinkToDelete(link.id)}
                        disabled={deleteMutation.isPending}
                        title="Delete link"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!linkToDelete} onOpenChange={(open) => !open && setLinkToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete invitation link?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the invitation link and it will no longer be usable.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
