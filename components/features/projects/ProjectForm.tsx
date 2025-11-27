"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Sparkles, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Project, IsoPhase, PhaseStatusValue } from "@/lib/types/database"

// Form schema combining create and update schemas
const projectFormSchema = z.object({
  name: z.string()
    .min(1, 'Project name is required')
    .max(200, 'Project name must be 200 characters or less')
    .trim(),

  description: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const trimmed = val.trim()
        return trimmed === '' ? null : trimmed
      }
      return val
    },
    z.string().max(2000, 'Description must be 2000 characters or less').nullable()
  ),

  start_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),

  current_phase: z.enum([
    'understand_context',
    'specify_requirements',
    'produce_design_solutions',
    'evaluate_against_requirements',
  ] as const),

  phase_status: z.object({
    understand_context: z.enum(['not_started', 'in_progress', 'completed'] as const),
    specify_requirements: z.enum(['not_started', 'in_progress', 'completed'] as const),
    produce_design_solutions: z.enum(['not_started', 'in_progress', 'completed'] as const),
    evaluate_against_requirements: z.enum(['not_started', 'in_progress', 'completed'] as const),
  }),
})

export type ProjectFormValues = z.infer<typeof projectFormSchema>

interface ProjectFormProps {
  project?: Project | null
  onSubmit: (data: ProjectFormValues) => void | Promise<void>
  onCancel?: () => void
  isLoading?: boolean
}

// Phase labels for better UX
const PHASE_LABELS: Record<IsoPhase, string> = {
  understand_context: 'Understand Context of Use',
  specify_requirements: 'Specify Requirements',
  produce_design_solutions: 'Produce Design Solutions',
  evaluate_against_requirements: 'Evaluate Against Requirements',
}

const PHASE_STATUS_LABELS: Record<PhaseStatusValue, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
}

export function ProjectForm({
  project,
  onSubmit,
  onCancel,
  isLoading = false,
}: ProjectFormProps) {
  const isEditMode = !!project
  const [isGenerating, setIsGenerating] = React.useState(false)

  // Initialize form with React Hook Form and Zod validation
  const form = useForm({
    resolver: zodResolver(projectFormSchema),
    mode: 'onBlur', // Validate on blur for real-time feedback
    defaultValues: project
      ? {
          name: project.name,
          description: project.description,
          start_date: project.start_date,
          current_phase: project.current_phase,
          phase_status: project.phase_status,
        }
      : {
          name: '',
          description: null,
          start_date: new Date().toISOString().split('T')[0],
          current_phase: 'understand_context',
          phase_status: {
            understand_context: 'not_started',
            specify_requirements: 'not_started',
            produce_design_solutions: 'not_started',
            evaluate_against_requirements: 'not_started',
          },
        },
  })

  const handleSubmit = async (data: ProjectFormValues) => {
    await onSubmit(data)
  }

  /**
   * Generate AI-powered project description
   */
  const handleGenerateDescription = async () => {
    const projectName = form.getValues('name')
    const currentDescription = form.getValues('description')

    // Validate that project name exists
    if (!projectName || projectName.trim() === '') {
      toast.error('Please enter a project name first')
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch('/api/ai/generate-project-description', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: projectName,
          description: currentDescription,
          additionalContext: {
            targetAudience: undefined,
            projectPhase: form.getValues('current_phase'),
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle different error types
        if (response.status === 429) {
          toast.error(`Rate limit exceeded. Please try again in ${data.retryAfter} seconds.`)
        } else if (response.status === 401) {
          toast.error('Please sign in to use AI features')
        } else {
          toast.error(data.message || 'Failed to generate description')
        }
        return
      }

      // Update form field with generated description
      form.setValue('description', data.description, {
        shouldValidate: true,
        shouldDirty: true,
      })

      toast.success('AI description generated successfully!')
    } catch (error) {
      console.error('Error generating description:', error)
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Project Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Name *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter project name"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormDescription>
                A clear, descriptive name for your HCI project (max 200 characters)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Description</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateDescription}
                  disabled={isLoading || isGenerating}
                  className="h-8 gap-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate with AI
                    </>
                  )}
                </Button>
              </div>
              <FormControl>
                <Textarea
                  placeholder="Describe your project goals, scope, and objectives"
                  className="resize-none h-24"
                  {...field}
                  value={(field.value as string | null) ?? ''}
                  disabled={isLoading || isGenerating}
                />
              </FormControl>
              <FormDescription>
                Provide context about your project (optional, max 2000 characters)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Start Date */}
        <FormField
          control={form.control}
          name="start_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Start Date *</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  {...field}
                  disabled={isLoading}
                  min="2020-01-01"
                  max="2030-12-31"
                />
              </FormControl>
              <FormDescription>
                When did or will this project begin?
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Current Phase */}
        <FormField
          control={form.control}
          name="current_phase"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Current Phase *</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select current phase" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.entries(PHASE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Which ISO 9241-210 phase is your project currently in?
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Phase Status Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium mb-2">Phase Status</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Track the progress of each ISO 9241-210 phase
            </p>
          </div>

          {/* Understand Context Phase */}
          <FormField
            control={form.control}
            name="phase_status.understand_context"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{PHASE_LABELS.understand_context}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(PHASE_STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Specify Requirements Phase */}
          <FormField
            control={form.control}
            name="phase_status.specify_requirements"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{PHASE_LABELS.specify_requirements}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(PHASE_STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Produce Design Solutions Phase */}
          <FormField
            control={form.control}
            name="phase_status.produce_design_solutions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{PHASE_LABELS.produce_design_solutions}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(PHASE_STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Evaluate Against Requirements Phase */}
          <FormField
            control={form.control}
            name="phase_status.evaluate_against_requirements"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{PHASE_LABELS.evaluate_against_requirements}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(PHASE_STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-2 pt-4">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : isEditMode ? 'Update Project' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
