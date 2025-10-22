'use client'

import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ApiResponse, Persona } from '@/lib/types/database'
import { useEffect, useState } from 'react';

export default function PersonaDetailPage() {

    const [persona, setPersona] = useState<Persona>();
    const [loadingPersonas, setLoadingPersonas] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter()
  const params = useParams<{ projectId: string; personaId: string }>()

    useEffect(() => {
        if (!params?.projectId || !params?.personaId) return;
      
        setLoadingPersonas(true);
        fetchPersona(params.projectId, params.personaId)
          .then((fetchedPersona) => {
            console.log('Fetched persona:', fetchedPersona);
            setPersona(fetchedPersona);
          })
          .catch((err) => setError(err.message))
          .finally(() => setLoadingPersonas(false));
      }, [params.projectId, params.personaId]);
    

  if (loadingPersonas) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading...</p>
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

  return (
    <div className="p-8">
      <Button variant="ghost" onClick={() => router.back()}>
        ← Back
      </Button>

      <p className="text-muted-foreground">Persona ID: {params.personaId}</p>

    <h1>{persona?.name}</h1>
    <h1>{persona?.age}</h1>
    <h1>{persona?.bio}</h1>
    <h1>{persona?.goals}</h1>
    <h1>{persona?.pain_points}</h1>
    <h1>{persona?.occupation}</h1>

    </div>
  )
}

async function fetchPersona(projectId: string, personaId: string): Promise<Persona> {
    const res = await fetch(`/api/projects/${projectId}/personas/${personaId}`);
    if (!res.ok) {
      throw new Error('Failed to fetch personas');
    }
    const data: ApiResponse<Persona> = await res.json();
    if (data.error) {
      throw new Error(data.error.message);
    }
    return data.data!;
  }
