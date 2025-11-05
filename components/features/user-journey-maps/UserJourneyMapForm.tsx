'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateUserJourneyMap } from '@/lib/hooks/use-user-journey-maps'
import { getDefaultJourneyStages, getSimpleJourneyStages } from '@/lib/utils/journey-map-templates'
import { useToast } from '@/hooks/use-toast'

// Simple form schema (we'll add stages from templates)
const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  description: z.string().max(2000, 'Description must be 2000 characters or less').optional(),
  template: z.enum(['default', 'simple']),
})

type FormValues = z.infer<typeof formSchema>

interface UserJourneyMapFormProps {
  projectId: string
  onSuccess?: () => void
}

export function UserJourneyMapForm({ projectId, onSuccess }: UserJourneyMapFormProps) {
  const { toast } = useToast()
  const createMutation = useCreateUserJourneyMap(projectId)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      template: 'default',
    },
  })

  const onSubmit = async (values: FormValues) => {
    try {
      // Get stages based on selected template
      const stages = values.template === 'simple'
        ? getSimpleJourneyStages()
        : getDefaultJourneyStages()

      // Create journey map with stages from template
      await createMutation.mutateAsync({
        title: values.title,
        description: values.description || null,
        persona_id: null,
        user_story_id: null,
        stages,
      })

      toast({
        title: 'Success!',
        description: 'User journey map created successfully.',
      })

      form.reset()
      onSuccess?.()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create journey map',
        variant: 'destructive',
      })
    }
  }

  const isLoading = createMutation.isPending

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title *</FormLabel>
              <FormControl>
                <Input
                  placeholder="E.g., E-commerce Checkout Journey"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe the purpose of this journey map..."
                  rows={3}
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormDescription>
                Optional description of what this journey map represents
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="template"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Journey Template *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a template" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="default">
                    <div className="flex flex-col items-start">
                      <span className="font-medium">Default (6 stages)</span>
                      <span className="text-xs text-muted-foreground">
                        Complete journey: Awareness → Support & Growth
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="simple">
                    <div className="flex flex-col items-start">
                      <span className="font-medium">Simple (4 stages)</span>
                      <span className="text-xs text-muted-foreground">
                        Quick start: Discovery → Usage
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Choose a template to start with pre-defined journey stages. You can customize it later.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-3">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Journey Map'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
