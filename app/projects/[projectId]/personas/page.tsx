'use client'

import { Users } from 'lucide-react'
import { useEffect, useState } from 'react';
import { useCurrentProject } from '@/lib/contexts/ProjectContext'
import { ApiResponse, Persona, Project, ProjectWithMembers } from '@/lib/types/database'
import { useRouter } from 'next/navigation'

export default function PersonasPage() {
  const { project, isLoading } = useCurrentProject()

  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loadingPersonas, setLoadingPersonas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter()

  useEffect(() => {
    if (!project) return;

    setLoadingPersonas(true);
    fetchPersonas(project.id)
      .then((personasArray) => {
        console.log('Fetched personas:', personasArray); // should log the array with 1 persona
        setPersonas(personasArray);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingPersonas(false));
  }, [project]);

  const handlePersonaClick = (persona: Persona) => {
    if (!project) return
    router.push(`/projects/${project.id}/personas/${persona.id}`)
  };

  if (isLoading || loadingPersonas) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  const handleAddPersona = async () => {
    if (!project) return;

    try {
      //setLoadingPersonas(true);
      await createNewPersona(project.id);
      const updatedPersonas = await fetchPersonas(project.id);
      setPersonas(updatedPersonas);
    } catch (err: any) {
      setError(err.message || "Failed to create persona");
    } finally {
      //setLoadingPersonas(false);
    }
  };


  return (
    <div className="flex flex-col items-center justify-start h-full p-8 text-center">
      <div className="rounded-full bg-muted p-6 mb-6">
        <Users className="h-16 w-16 text-muted-foreground" />
      </div>
      <h1 className="text-3xl font-bold mb-4">Personas</h1>

      {personas.length === 0 ? (
        <p className="text-xl text-muted-foreground mb-4">No personas yet.</p>
      ) : (
        <div className="flex flex-wrap gap-4 w-full max-w-4xl justify-start">
          {personas.map((persona) => (
            <div
              key={persona.id}
              onClick={() => handlePersonaClick(persona)}
              className="p-4 border rounded-lg hover:shadow-lg cursor-pointer transition flex items-center space-x-4"
            >
              {persona.photo_url && (
                <img
                  src={persona.photo_url}
                  alt={persona.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              )}

              <div>
                <h2 className="font-bold text-lg">{persona.name}</h2>
                <p className="text-muted-foreground text-sm">{persona.created_at}</p>
              </div>
            </div>
          ))}
        </div>

      )}

      <button
        onClick={() => handleAddPersona()}
        className="rounded-xl bg-blue-600 text-white px-4 py-2 hover:bg-blue-700"
      >
        Add Persona
      </button>

    </div>
  );

}

async function fetchPersonas(projectId: string): Promise<Persona[]> {
  const res = await fetch(`/api/projects/${projectId}/personas`);
  if (!res.ok) {
    throw new Error('Failed to fetch personas');
  }
  const data: ApiResponse<Persona[]> = await res.json();
  if (data.error) {
    throw new Error(data.error.message);
  }
  return data.data!;
}


async function createNewPersona(projectId: string) {
  const res = await fetch(`/api/projects/${projectId}/personas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Charles Bingley',
      age: 30,
      occupation: 'UX Designer',
      bio: 'Creative and detail-oriented UX designer...',
      goals: ['Improve user satisfaction', 'Streamline onboarding'],
      pain_points: ['Slow loading times', 'Unclear navigation'] || [],
      photo_url: null,
      metadata: {},
    }),
  })

  if (!res.ok) {
    throw new Error('Failed to create persona')
  }

  return await res.json()
}


