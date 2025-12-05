'use client'

import { useState } from 'react'
import { FeatureFormDialog } from '@/components/shared/FeatureFormDialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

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
  const [generateWithAI, setGenerateWithAI] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (generateWithAI) {
        const persona = await sendPrompt(name, role)
        await createGeneratedPersona(projectId, persona)
      } else {
        await createNewPersona(projectId, name, role)
      }

      setName('')
      setRole('')
      setGenerateWithAI(false)
      onOpenChange(false)
      onSuccess?.()
    } catch (err) {
      console.error('Failed to create persona:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create persona'
      alert(errorMessage)
    } finally {
      setIsSubmitting(false)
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
      isSubmitting={isSubmitting}
      maxWidth="3xl"
    >
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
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
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g., Product Manager"
              required
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="ai-toggle">Generate with AI</Label>
            <button
              type="button"
              onClick={() => setGenerateWithAI(!generateWithAI)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                generateWithAI ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  generateWithAI ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
    </FeatureFormDialog>
  )
}

async function sendPrompt(name: string, role: string) {
  const res = await fetch('/api/ai/generate-persona', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, role }),
  })
  const data = await res.json()
  return data.persona
}

async function createNewPersona(projectId: string, name: string, role: string) {
  const res = await fetch(`/api/projects/${projectId}/personas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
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
    }),
  })

  if (!res.ok) {
    throw new Error('Failed to create persona')
  }

  return await res.json()
}

async function createGeneratedPersona(projectId: string, persona: Record<string, unknown>) {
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

  const res = await fetch(`/api/projects/${projectId}/personas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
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
    }),
  })

  if (!res.ok) {
    throw new Error('Failed to create persona')
  }

  return await res.json()
}
