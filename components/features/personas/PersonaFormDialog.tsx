'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { FeatureFormDialog } from '@/components/shared/FeatureFormDialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useCreatePersona } from '@/lib/hooks/use-personas'
import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'

interface PersonaFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  onSuccess?: () => void
}

export function PersonaFormDialog({
  open,
  onOpenChange,
  projectId,
  onSuccess,
}: PersonaFormDialogProps) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [generateWithAI, setGenerateWithAI] = useState(false)

  const createMutation = useCreatePersona(projectId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      let personaData

      if (generateWithAI) {
        setAiLoading(true)
        const generatedPersona = await sendPrompt(name, role)
        personaData = buildPersonaDataFromGenerated(generatedPersona)
        setAiLoading(false)
      } else {
        personaData = buildBasicPersonaData(name, role)
      }

      createMutation.mutate(personaData, {
        onSuccess: () => {
          toast.success('Persona created successfully!')
          setName('')
          setRole('')
          setGenerateWithAI(false)
          onOpenChange(false)
          onSuccess?.()
        },
        onError: (error) => {
          toast.error(`Failed to create persona: ${error.message}`)
        },
      })
    } catch (err) {
      console.error('Failed to generate persona:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate persona'
      toast.error(errorMessage)
    }
  }

  return (
    <FeatureFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create New Persona"
      description="Add a new persona to your project. You can generate details with AI or create manually."
      onSubmit={handleSubmit}
      submitLabel="Create Persona"
      isSubmitting={createMutation.isPending || aiLoading}
      maxWidth="3xl"
    >
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              maxLength={18}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sarah Johnson"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Persona Role</Label>
            <Input
              id="role"
              value={role}
              maxLength={28}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g., Product Manager"
              required
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="ai-toggle">Generate with AI</Label>
            <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setGenerateWithAI(!generateWithAI)}
                  //onClick={() => onAiOptimizeChange(!aiOptimizeTimeline)}
                  //disabled={isGenerating}
                  className="h-7 px-2 gap-1"
                >
                  <Sparkles className={`h-3.5 w-3.5 ${generateWithAI ? 'text-yellow-400' : ''}`} />
                  <span className="text-xs">AI Generate</span>
                </Button>
          </div>
    </FeatureFormDialog>
  )
}

// Helper function to fetch AI-generated persona
async function sendPrompt(name: string, role: string) {
  const res = await fetch('/api/ai/generate-persona', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, role }),
  })
  const data = await res.json()
  return data.persona
}

// Helper function to build basic persona data
function buildBasicPersonaData(name: string, role: string) {
  return {
    photo_url: null,
    name,
    role,
    age: null,
    occupation: '',
    location: '',
    gender: '',
    relationship_status: '',
    education: '',
    buzzwords: [],
    personality_01: 0,
    personality_02: 0,
    personality_03: 0,
    personality_04: 0,
    motivation: '',
    goals: [],
    pain_points: [],
    skill_01: 0,
    skill_02: 0,
    skill_03: 0,
    metadata: {},
  }
}

// Helper function to build persona data from AI-generated data
function buildPersonaDataFromGenerated(persona: Record<string, unknown>) {
  const age = typeof persona.age === 'number' ? persona.age : 0
  let agePrefix = 'young'
  if (age < 30) {
    agePrefix = 'young'
  } else if (age > 60) {
    agePrefix = 'old'
  } else {
    agePrefix = 'adult'
  }

  const gender = typeof persona.gender === 'string' ? persona.gender : ''
  const genderPrefix = gender === 'Male' ? 'man' : 'woman'

  return {
    photo_url: `/persona_default_images/${agePrefix}_${genderPrefix}_${persona.skin_tone ?? 'default'}.png`,
    name: persona.name ?? '',
    role: persona.role ?? '',
    age: persona.age ?? null,
    occupation: persona.occupation ?? '',
    location: persona.location ?? '',
    gender: persona.gender ?? '',
    relationship_status: persona.relationship_status ?? '',
    education: persona.education ?? '',
    buzzwords: persona.buzzwords ?? [],
    personality_01: persona.personality_01 ?? 0,
    personality_02: persona.personality_02 ?? 0,
    personality_03: persona.personality_03 ?? 0,
    personality_04: persona.personality_04 ?? 0,
    motivation: persona.motivation ?? '',
    goals: persona.goals ?? [],
    pain_points: persona.pain_points ?? [],
    skill_01: persona.skill_01 ?? 0,
    skill_02: persona.skill_02 ?? 0,
    skill_03: persona.skill_03 ?? 0,
    metadata: {},
  }
}
