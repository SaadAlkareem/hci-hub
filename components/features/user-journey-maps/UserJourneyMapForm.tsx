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
import { useCreateUserJourneyMapLocal } from '@/lib/hooks/use-user-journey-maps-local'
import { usePersonas } from '@/lib/hooks/use-personas'
import { useUserStories } from '@/lib/hooks/use-user-stories'
import { type StageName, getStagesByNames } from '@/lib/utils/journey-map-templates'
import { generateJourneyMapPrompt } from '@/lib/utils/ai-prompt-generator'
import {isMockMode, USE_AI_API, USE_LOCAL_STORAGE} from '@/lib/config/environment'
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
  const [aiPrompt] = useState<string>('')
  const [aiResponse, setAiResponse] = useState<string>('')
  const [showPromptDialog, setShowPromptDialog] = useState(false)
  const [showResponseDialog, setShowResponseDialog] = useState(false)
  const [aiOptimizeTimeline, setAiOptimizeTimeline] = useState(false)

  // Use LocalStorage or Supabase based on config
  const createMutationSupabase = useCreateUserJourneyMap(projectId)
  const createMutationLocal = useCreateUserJourneyMapLocal(projectId)
  const createMutation = USE_LOCAL_STORAGE ? createMutationLocal : createMutationSupabase

  // Fetch personas and user stories (environment-aware)
  const { data: personas = [], isLoading: personasLoading } = usePersonas(projectId)
  const { data: userStoriesData, isLoading: userStoriesLoading } = useUserStories(projectId)
  const userStories = userStoriesData?.items ?? []

  const form = useForm<CreateUserJourneyMapFormInput>({
    resolver: zodResolver(createUserJourneyMapFormSchema),
    defaultValues: {
      title: '',
      description: '',
      persona_id: '',
      timeline: [],
      ai_optimize_timeline: false,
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
        timelineStoryIds: values.timeline,
        selectedStages: selectedStages,
        aiOptimizeTimeline: values.ai_optimize_timeline,
      })

      console.log('✅ Prompt generated, length:', prompt.length)

      let stages

      // Conditional AI API call based on config
      if (USE_AI_API) {
        console.log('🤖 Calling AI API (USE_AI_API = true)...')

        try {
          const aiResponse = await fetch('/api/ai/generate-journey-map', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              prompt: prompt,
              model: 'gpt-4o',
            }),
          })

          if (!aiResponse.ok) {
            const errorData = await aiResponse.json()
            console.warn('⚠️ AI API failed, falling back to templates:', errorData.error)

            // Fallback to templates
            stages = getStagesByNames(selectedStages)

            toast({
              title: 'AI Unavailable',
              description: 'Using template stages instead. AI credits may be exhausted.',
              variant: 'default',
            })
          } else {
            const aiData = await aiResponse.json()
            console.log('✅ AI response received:', aiData)

            // Store raw response for preview
            setAiResponse(JSON.stringify(aiData, null, 2))

            stages = aiData.stages

            if (!stages || stages.length === 0) {
              console.warn('⚠️ AI returned empty stages, falling back to templates')
              stages = getStagesByNames(selectedStages)
            } else {
              console.log(`✅ Generated ${stages.length} stages from AI`)

              // Show AI response preview dialog
              setShowResponseDialog(true)
            }
          }
        } catch (error) {
          console.error('❌ AI API error, falling back to templates:', error)
          stages = getStagesByNames(selectedStages)

          toast({
            title: 'AI Error',
            description: 'Using template stages instead.',
            variant: 'default',
          })
        }
      } else {
        // Use template stages (no AI)
        console.log('📋 Using template stages (USE_AI_API = false)')
        stages = getStagesByNames(selectedStages)

        toast({
          title: 'Templates Mode',
          description: 'Using predefined stage templates.',
        })
      }

      await createMutation.mutateAsync({
        title: values.title,
        description: values.description || null,
        persona_id: values.persona_id,
        timeline: values.timeline,
        ai_optimize_timeline: values.ai_optimize_timeline,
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
                    form.watch('timeline').length > 0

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
          name="timeline"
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
                  aiOptimizeTimeline={form.watch('ai_optimize_timeline')}
                  onAiOptimizeChange={(value) => {
                    form.setValue('ai_optimize_timeline', value)
                    setAiOptimizeTimeline(value)
                  }}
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
              onClick={() => {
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

      {/* AI Response Preview Dialog */}
      <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>AI Response Preview</DialogTitle>
            <DialogDescription>
              This is the raw response from the AI API, showing generated stages with all details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-md max-h-[60vh] overflow-y-auto">
              <pre className="text-xs whitespace-pre-wrap font-mono">{aiResponse}</pre>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(aiResponse)
                  toast({
                    title: 'Copied!',
                    description: 'AI response copied to clipboard',
                  })
                }}
              >
                Copy to Clipboard
              </Button>
              <Button
                onClick={() => {
                  setShowResponseDialog(false)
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
