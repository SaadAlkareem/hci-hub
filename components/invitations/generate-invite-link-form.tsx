"use client"

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, Copy, Link as LinkIcon } from 'lucide-react'
import { useCreateInvitationLink } from '@/lib/hooks/invitations'
import { useToast } from '@/hooks/use-toast'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { InvitationRole } from '@/lib/api/invitations/types'

// Validation schema
const generateLinkSchema = z.object({
  role: z.enum(['editor', 'viewer', 'member']),
  expiresIn: z.enum(['24h', '7d', '30d', 'never']),
  maxUses: z
    .union([z.string(), z.number(), z.undefined()])
    .optional()
    .transform((val) => {
      if (typeof val === 'string' && val.trim() !== '') {
        return parseInt(val, 10)
      }
      if (typeof val === 'number') {
        return val
      }
      return undefined
    })
    .refine((val) => val === undefined || val > 0, {
      message: 'Max uses must be a positive number',
    }),
})

type GenerateLinkFormValues = z.infer<typeof generateLinkSchema>

interface GenerateInviteLinkFormProps {
  projectId: string
  onSuccess?: () => void
}

export function GenerateInviteLinkForm({
  projectId,
  onSuccess,
}: GenerateInviteLinkFormProps) {
  const { toast } = useToast()
  const createLink = useCreateInvitationLink(projectId)
  const [generatedLink, setGeneratedLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const form = useForm<GenerateLinkFormValues>({
    resolver: zodResolver(generateLinkSchema),
    defaultValues: {
      role: 'member',
      expiresIn: '7d',
      maxUses: '',
    },
  })

  const onSubmit = async (values: GenerateLinkFormValues) => {
    try {
      const response = await createLink.mutateAsync({
        role: values.role as Exclude<InvitationRole, 'owner'>,
        expiresIn: values.expiresIn,
        maxUses: values.maxUses,
      })

      const invitationUrl = response.data.invitation_url
      if (invitationUrl) {
        setGeneratedLink(invitationUrl)
        toast({
          title: 'Invitation link created',
          description: 'Your invitation link has been generated successfully',
        })
        onSuccess?.()
      }
    } catch (error) {
      toast({
        title: 'Failed to create link',
        description:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred',
        variant: 'destructive',
      })
    }
  }

  const copyToClipboard = async () => {
    if (!generatedLink) return

    try {
      await navigator.clipboard.writeText(generatedLink)
      setCopied(true)
      toast({
        title: 'Link copied',
        description: 'The invitation link has been copied to your clipboard',
      })

      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({
        title: 'Failed to copy',
        description: 'Please copy the link manually',
        variant: 'destructive',
      })
    }
  }

  const resetForm = () => {
    setGeneratedLink(null)
    form.reset()
  }

  return (
    <div className="space-y-6">
      {!generatedLink ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose the level of access for people using this link
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expiresIn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Link Expiration</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select expiration time" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="24h">24 hours</SelectItem>
                      <SelectItem value="7d">7 days</SelectItem>
                      <SelectItem value="30d">30 days</SelectItem>
                      <SelectItem value="never">Never</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    When should this invitation link expire?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxUses"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Uses (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="Unlimited"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Limit how many people can use this link
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button
                type="submit"
                disabled={createLink.isPending}
                className="w-full sm:w-auto"
              >
                <LinkIcon className="mr-2 h-4 w-4" />
                {createLink.isPending ? 'Generating...' : 'Generate Link'}
              </Button>
            </div>
          </form>
        </Form>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border bg-slate-50 p-4 dark:bg-slate-900">
            <div className="mb-2 flex items-center gap-2">
              <LinkIcon className="h-4 w-4 text-slate-500" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Your invitation link
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={generatedLink}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={copyToClipboard}
                className="shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Link generated successfully! Share it with your team members.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={resetForm}>
              Generate Another Link
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
