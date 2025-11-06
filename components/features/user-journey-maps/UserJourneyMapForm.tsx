'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createUserJourneyMapFormSchema } from '@/lib/validations/user-journey-map'
import type { CreateUserJourneyMapFormInput } from '@/lib/validations/user-journey-map'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useCreateUserJourneyMap } from '@/lib/hooks/use-user-journey-maps'
import { usePersonas } from '@/lib/hooks/use-personas'
import { useUserStories } from '@/lib/hooks/use-user-stories'
import { getStagesByNames, type StageName } from '@/lib/utils/journey-map-templates'
import { generateJourneyMapPrompt } from '@/lib/utils/ai-prompt-generator'
import { isMockMode } from '@/lib/config/environment'
import { useToast } from '@/hooks/use-toast'
import { useState } from 'react'
import { UserStoryTimeline } from './UserStoryTimeline'
import { StageSelector } from './StageSelector'

interface UserJourneyMapFormProps {
  projectId: string
  onSuccess?: () => void
}

export function UserJourneyMapForm({ projectId, onSuccess }: UserJourneyMapFormProps) {
  const { toast } = useToast()
  const [selectedStages, setSelectedStages] = useState<StageName[]>([])
  const [aiPrompt, setAiPrompt] = useState<string>('')
  const [showPromptDialog, setShowPromptDialog] = useState(false)
  const [aiOptimizeTimeline, setAiOptimizeTimeline] = useState(false)
  const createMutation = useCreateUserJourneyMap(projectId)

  // Fetch personas and user stories (environment-aware)
  const { data: personas = [], isLoading: personasLoading } = usePersonas(projectId)
  const { data: userStories = [], isLoading: userStoriesLoading } = useUserStories(projectId)

  const form = useForm<CreateUserJourneyMapFormInput>({
    resolver: zodResolver(createUserJourneyMapFormSchema),
    defaultValues: {
      title: '',
      description: '',
      persona_id: '',
      user_story_ids: [],
    },
  })

  const onSubmit = async (values: CreateUserJourneyMapFormInput) => {
    console.log('🚀 Form submitted with values:', values)
    console.log('📊 Selected stages:', selectedStages)
    console.log('🎭 Mock mode?', isMockMode())

    try {
      // Find the selected persona
      const selectedPersona = personas.find(p => p.id === values.persona_id)
      console.log('👤 Selected persona:', selectedPersona)

      if (!selectedPersona) {
        throw new Error('Selected persona not found')
      }

      // Generate AI prompt
      console.log('🤖 Generating AI prompt...')
      console.log('🤖 AI Optimize Timeline:', aiOptimizeTimeline)
      const prompt = generateJourneyMapPrompt({
        title: values.title,
        description: values.description || null,
        persona: selectedPersona,
        userStories: userStories,
        timelineStoryIds: values.user_story_ids,
        selectedStages: selectedStages,
        aiOptimizeTimeline: aiOptimizeTimeline,
      })

      console.log('✅ Prompt generated, length:', prompt.length)

      // Mock mode: Show prompt in dialog
      if (isMockMode()) {
        console.log('📋 Opening prompt dialog...')
        setAiPrompt(prompt)
        setShowPromptDialog(true)
        console.log('Dialog state set to true')
        return
      }

      // Production mode: Send to AI API (to be implemented)
      // TODO: Send prompt to AI API and get generated journey stages
      // const aiResponse = await fetch('/api/ai/generate-journey', { ... })
      // const generatedStages = parseAIResponse(aiResponse)

      // For now, use template stages
      const stages = getStagesByNames(selectedStages)

      await createMutation.mutateAsync({
        title: values.title,
        description: values.description || null,
        persona_id: values.persona_id,
        user_story_ids: values.user_story_ids,
        stages,
      })

      toast({
        title: 'Success!',
        description: 'User journey map created successfully.',
      })

      form.reset()
      setSelectedStages([])
      onSuccess?.()
    } catch (error) {
      console.error('❌ Error in onSubmit:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create journey map',
        variant: 'destructive',
      })
    }
  }

  const isLoading = createMutation.isPending || personasLoading || userStoriesLoading
  const canSubmit = !isLoading &&
                    personas.length > 0 &&
                    userStories.length > 0 &&
                    selectedStages.length > 0 &&
                    form.watch('user_story_ids').length > 0

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full max-w-full overflow-hidden">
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
              <FormDescription>
                Optional description of what this journey map represents
              </FormDescription>
              <FormControl>
                <Textarea
                  placeholder="Describe the purpose of this journey map..."
                  rows={3}
                  value={field.value || ''}
                  onChange={field.onChange}
                  disabled={isLoading}
                />
              </FormControl>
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
              <FormDescription>
                Select the persona this journey map is based on
              </FormDescription>
              <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a persona" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent
                  className="z-50"
                  style={{
                    backgroundColor: 'hsl(var(--background))',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
                  }}
                >
                  {personas.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground">
                      No personas available. Create a persona first.
                    </div>
                  ) : (
                    personas.map((persona) => (
                      <SelectItem key={persona.id} value={persona.id} className="cursor-pointer bg-background hover:bg-accent">
                        {persona.name} {persona.role && `- ${persona.role}`}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="user_story_ids"
          render={({ field }) => (
            <FormItem className="w-full max-w-full overflow-hidden">
              <FormLabel>User Story Journey *</FormLabel>
              <FormDescription>
                Build your journey timeline by adding user stories. Stories can be added multiple times and reordered.
              </FormDescription>
              <FormControl className="w-full max-w-full overflow-hidden">
                <UserStoryTimeline
                  userStories={userStories}
                  selectedStoryIds={field.value}
                  onChange={field.onChange}
                  disabled={isLoading || userStories.length === 0}
                  aiOptimizeTimeline={aiOptimizeTimeline}
                  onAiOptimizeChange={setAiOptimizeTimeline}
                />
              </FormControl>
              {userStories.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No user stories available. Create a user story first.
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Stage selection with checkboxes */}
        <StageSelector
          selectedStages={selectedStages}
          onChange={setSelectedStages}
          disabled={isLoading}
        />

          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              disabled={!canSubmit}
              onClick={(e) => {
                console.log('🔘 Button clicked!')
                console.log('📋 canSubmit:', canSubmit)
                console.log('📝 Form values:', form.getValues())
                console.log('✅ Form valid?', form.formState.isValid)
                console.log('❌ Form errors:', form.formState.errors)
              }}
            >
              {isLoading ? 'Creating...' : 'Create Journey Map'}
            </Button>
          </div>
        </form>
      </Form>

      {/* AI Prompt Preview Dialog (Mock Mode) */}
      <Dialog open={showPromptDialog} onOpenChange={setShowPromptDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>AI Prompt Preview (Mock Mode)</DialogTitle>
            <DialogDescription>
              This is the prompt that will be sent to the AI to generate personalized journey map stages.
              In production mode, this prompt will be sent to the AI API automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-md">
              <pre className="text-sm whitespace-pre-wrap font-mono">{aiPrompt}</pre>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(aiPrompt)
                  toast({
                    title: 'Copied!',
                    description: 'Prompt copied to clipboard',
                  })
                }}
              >
                Copy to Clipboard
              </Button>
              <Button
                onClick={() => {
                  setShowPromptDialog(false)
                  toast({
                    title: 'Preview Complete',
                    description: 'You can now integrate this with your AI API',
                  })
                }}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
