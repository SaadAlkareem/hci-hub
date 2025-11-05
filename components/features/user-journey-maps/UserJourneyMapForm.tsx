'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createUserJourneyMapSchema } from '@/lib/validations/user-journey-map'
import type { CreateUserJourneyMapInput } from '@/lib/validations/user-journey-map'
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
import { Checkbox } from '@/components/ui/checkbox'
import { useCreateUserJourneyMap } from '@/lib/hooks/use-user-journey-maps'
import { usePersonas } from '@/lib/hooks/use-personas'
import { useUserStories } from '@/lib/hooks/use-user-stories'
import { getDefaultJourneyStages, getSimpleJourneyStages } from '@/lib/utils/journey-map-templates'
import { useToast } from '@/hooks/use-toast'
import { useState } from 'react'

interface UserJourneyMapFormProps {
  projectId: string
  onSuccess?: () => void
}

export function UserJourneyMapForm({ projectId, onSuccess }: UserJourneyMapFormProps) {
  const { toast } = useToast()
  const [template, setTemplate] = useState<'default' | 'simple'>('default')
  const createMutation = useCreateUserJourneyMap(projectId)

  // Fetch personas and user stories
  const { data: personas = [], isLoading: personasLoading } = usePersonas(projectId)
  const { data: userStories = [], isLoading: userStoriesLoading } = useUserStories(projectId)

  const form = useForm<CreateUserJourneyMapInput>({
    resolver: zodResolver(createUserJourneyMapSchema),
    defaultValues: {
      title: '',
      description: '',
      persona_id: '',
      user_story_ids: [],
      stages: getDefaultJourneyStages(),
    },
  })

  const onSubmit = async (values: CreateUserJourneyMapInput) => {
    try {
      await createMutation.mutateAsync(values)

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

  const isLoading = createMutation.isPending || personasLoading || userStoriesLoading

  // Update stages when template changes
  const handleTemplateChange = (newTemplate: 'default' | 'simple') => {
    setTemplate(newTemplate)
    const stages = newTemplate === 'simple' ? getSimpleJourneyStages() : getDefaultJourneyStages()
    form.setValue('stages', stages)
  }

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
                  value={field.value || ''}
                  onChange={field.onChange}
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
          name="persona_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Persona *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a persona" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {personas.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground">
                      No personas available. Create a persona first.
                    </div>
                  ) : (
                    personas.map((persona) => (
                      <SelectItem key={persona.id} value={persona.id}>
                        {persona.name} {persona.role && `- ${persona.role}`}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormDescription>
                Select the persona this journey map is based on
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="user_story_ids"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel>User Stories *</FormLabel>
                <FormDescription>
                  Select at least one user story that this journey map addresses
                </FormDescription>
              </div>
              {userStories.length === 0 ? (
                <div className="p-4 border rounded-md text-sm text-muted-foreground">
                  No user stories available. Create a user story first.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto border rounded-md p-4">
                  {userStories.map((story) => (
                    <FormField
                      key={story.id}
                      control={form.control}
                      name="user_story_ids"
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={story.id}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(story.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, story.id])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== story.id
                                        )
                                      )
                                }}
                                disabled={isLoading}
                              />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer">
                              <div>
                                <div className="font-medium">{story.title}</div>
                                <div className="text-xs text-muted-foreground">
                                  As a {story.user_role}, {story.action}
                                </div>
                              </div>
                            </FormLabel>
                          </FormItem>
                        )
                      }}
                    />
                  ))}
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Template selection (affects stages) */}
        <div className="space-y-2">
          <FormLabel>Journey Template</FormLabel>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={template === 'default' ? 'default' : 'outline'}
              onClick={() => handleTemplateChange('default')}
              disabled={isLoading}
            >
              Default (6 stages)
            </Button>
            <Button
              type="button"
              variant={template === 'simple' ? 'default' : 'outline'}
              onClick={() => handleTemplateChange('simple')}
              disabled={isLoading}
            >
              Simple (4 stages)
            </Button>
          </div>
          <FormDescription>
            Choose a template to start with pre-defined journey stages
          </FormDescription>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="submit" disabled={isLoading || personas.length === 0 || userStories.length === 0}>
            {isLoading ? 'Creating...' : 'Create Journey Map'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
