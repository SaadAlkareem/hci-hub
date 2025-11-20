"use client"

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSendInvitation } from '@/lib/hooks/invitations'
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
import { Textarea } from '@/components/ui/textarea'
import type { InvitationRole } from '@/lib/api/invitations/types'

// Validation schema
const inviteByEmailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  role: z.enum(['owner', 'editor', 'viewer', 'member']),
  message: z
    .string()
    .max(500, 'Message must be 500 characters or less')
    .optional(),
})

type InviteByEmailFormValues = z.infer<typeof inviteByEmailSchema>

interface InviteByEmailFormProps {
  projectId: string
  onSuccess?: () => void
}

export function InviteByEmailForm({
  projectId,
  onSuccess,
}: InviteByEmailFormProps) {
  const { toast } = useToast()
  const sendInvitation = useSendInvitation(projectId)

  const form = useForm<InviteByEmailFormValues>({
    resolver: zodResolver(inviteByEmailSchema),
    defaultValues: {
      email: '',
      role: 'member',
      message: '',
    },
  })

  const onSubmit = async (values: InviteByEmailFormValues) => {
    try {
      await sendInvitation.mutateAsync({
        email: values.email,
        role: values.role as InvitationRole,
        message: values.message || undefined,
        expiresIn: '7d', // Default to 7 days
      })

      toast({
        title: 'Invitation sent',
        description: `An invitation has been sent to ${values.email}`,
      })

      form.reset()
      onSuccess?.()
    } catch (error) {
      toast({
        title: 'Failed to send invitation',
        description:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred',
        variant: 'destructive',
      })
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="colleague@example.com"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Enter the email address of the person you want to invite
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Choose the level of access for this team member
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Personal Message (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add a personal message to the invitation..."
                  className="resize-none"
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                {field.value?.length || 0}/500 characters
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button
            type="submit"
            disabled={sendInvitation.isPending}
            className="w-full sm:w-auto"
          >
            {sendInvitation.isPending ? 'Sending...' : 'Send Invitation'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
