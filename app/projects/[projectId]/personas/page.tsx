'use client'

import { Loader2, MoreVertical, Sparkles, Users } from 'lucide-react'
import { useEffect, useState } from 'react';
import { useCurrentProject } from '@/lib/contexts/ProjectContext'
import { ApiResponse, Persona } from '@/lib/types/database'
import { useRouter } from 'next/navigation'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { Button } from '@/components/ui/button';

export default function PersonasPage() {
  const { project, isLoading } = useCurrentProject()
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loadingPersonas, setLoadingPersonas] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generateWithAI, setGenerateWithAI] = useState<boolean>(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);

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

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");

  const handleCreatePersona = async () => {
    console.log("Creating persona with:", { name, role });
    if (!project) return;

    try {
      setIsGenerating(true);
      if(generateWithAI){
        let persona =  await sendPrompt();
        await createGeneratedPersona(project.id,persona);
      }else{
        await createNewPersona(project.id, name, role);
      }
      setName("");
      setRole("");
      setIsGenerating(false);

      const updatedPersonas = await fetchPersonas(project.id);
      setPersonas(updatedPersonas);
    } catch (err: any) {
      setError(err.message || "Failed to create persona");
    } finally {
      setIsGenerating(false);
    }

    setIsOpen(false);
  };

  const handleDelete = async (personaId: string) => {
    console.log(personaId);
    if (!project) return;
    try {
      setIsDeleting(personaId);
      const res = await fetch(`/api/projects/${project.id}/personas/${personaId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const msg = await res.text();
        console.error("Failed to delete persona:", msg);
        alert("Failed to delete persona.");
        return;
      }

      console.log("Persona deleted successfully");
      setOpenDropdown(null);

      const updatedPersonas = await fetchPersonas(project.id);
      setPersonas(updatedPersonas);
    } catch (err) {
      console.error("Error deleting persona:", err);
      alert("Error deleting persona.");
    } finally {
      setIsDeleting(null);
    }


  };


  const sendPrompt = async () => {
    const res = await fetch('/api/ai/generate-persona', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, role: role })
    })
    const data = await res.json()
    console.log(data.persona);
    return data.persona
  }
  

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



  return (
    <div className="flex flex-col items-center justify-start h-full p-8 text-center">
      <div className="rounded-full bg-muted p-6 mb-6">
        <Users className="h-16 w-16 text-muted-foreground" />
      </div>
      <h1 className="text-3xl font-bold mb-4">Personas</h1>


      {/* Modal backdrop */}
      {isOpen && (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
    {/* Modal box */}
    <div className="bg-black rounded-2xl shadow-lg p-6 w-full max-w-md border border-gray-300">
      <h2 className="text-xl font-semibold mb-2 text-start" style={{marginBottom: "0px"}}>
        Create New Persona
      </h2>

      <div className="text-start">
      <p className='text-sm'>Create a new user journey map to visualize the user experience across different stages. Choose a template to get started quickly.</p>

        {/* Name */}
        <div className='mt-4'>
          <label className="text-sm font-medium mb-1">Name *</label>
          <input
            type="text"
            disabled={isGenerating}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-white-500"
            placeholder='E.g., John Doe'
          />
        </div>

        {/* Role */}
        <div className='mt-6'>
          <label className="text-sm font-medium mb-1">Persona Role *</label>
          <input
            type="text"
            disabled={isGenerating}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-white-500"
            placeholder='E.g. Power-User, Administrator, etc.'
          />
        </div>

        {/* AI Toggle */}
        <div className="flex justify-between mt-4">
           <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setGenerateWithAI(!generateWithAI)}
                  //onClick={() => onAiOptimizeChange(!aiOptimizeTimeline)}
                  disabled={isGenerating}
                  className="h-7 px-2 gap-1"
                >
                  <Sparkles className={`h-3.5 w-3.5 ${generateWithAI ? 'text-yellow-400' : ''}`} />
                  <span className="text-xs">AI Generate</span>
                </Button>
        </div>
      </div>

            {/* Buttons */}
            <div className="flex justify-end mt-6 gap-3">
              <Button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isGenerating}
                className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-700"
              >
                Cancel
              </Button>

              {!isGenerating ? (
                <Button
                  type="button"
                  onClick={handleCreatePersona}
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-md bg-[#DC3C05] text-white hover:bg-[#fb7b50]"
                >
                  Create Persona
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-md bg-[#DC3C05] text-white hover:bg-[#fb7b50]"
                >
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </Button>
              )}
            </div>
          </div>
        </div>
)}



      <div className="flex flex-wrap gap-4 w-full max-w-4xl justify-start">
        {/* CREATE PERSONA CARD */}
        <div
          onClick={() => setIsOpen(true)}
          className="p-4 border rounded-lg hover:shadow-lg hover:text-[#DC3C05] cursor-pointer transition flex flex-col items-center justify-center text-center text-muted-foreground"
        >
          <span className="text-3xl font-bold mb-1">＋</span>
          <span className="font-medium">Create Persona</span>
        </div>

        {/* EXISTING PERSONAS */}
        {personas.map((persona) => (
  <div
    key={persona.id}
    className="relative p-2 pr-14 border rounded-lg cursor-pointer transition flex items-center space-x-2"
  >
    {/* Dropdown button (top-right corner) */}
    <div className="absolute top-2 right-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="h-8 w-8 flex items-center justify-center border-gray-300 rounded-lg focus:outline-none">
            <MoreVertical className="h-4 w-4 text-gray-100" />
            <span className="sr-only">Open menu</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="bg-black border border-gray-700 rounded-lg"
        >
          <DropdownMenuItem
            onClick={() => handleDelete(persona.id)}
            className="text-white hover:bg-gray-800 rounded-lg p-2"
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>

    {/* Persona image */}
    {persona.photo_url && (
      <img
        src={persona.photo_url}
        alt={persona.name}
        className="w-12 h-12 rounded-full object-cover"
      />
    )}

    {/* Persona info */}
    <div onClick={() => handlePersonaClick(persona)}>
      <h2 className="font-bold text-lg">{persona.name}</h2>
      <p className="text-muted-foreground text-sm">{persona.role}{persona.age && `, ${persona.age}`}</p>
    </div>
  </div>
))}


      </div>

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

async function createNewPersona(projectId: string, name: string, role: string) {
  const res = await fetch(`/api/projects/${projectId}/personas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      photo_url: null,
      name: name,
      role: role,
      age: null,
      occupation: '',
      location: "",
      gender: "",
      relationship_status: "",
      education: "",
      buzzwords: [],
      personality_01: 0,
      personality_02: 0,
      personality_03: 0,
      personality_04: 0,
      motivation: "",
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

async function createGeneratedPersona(projectId: string, persona: any) {
  let agePrefix = "young";
  if(persona.age < 30){
    agePrefix = "young";
  }else if(persona.age > 60){
    agePrefix = "old";
  }else{
    agePrefix = "adult";
  }

  let genderPrefix = persona.gender == "Male" ? "man" : "woman";

  const res = await fetch(`/api/projects/${projectId}/personas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      photo_url: `/persona_default_images/${agePrefix}_${genderPrefix}_${persona.skin_tone}.png`,
      name: persona.name,
      role: persona.role,
      age: persona.age,
      occupation: persona.occupation,
      location: persona.location,
      gender: persona.gender,
      relationship_status: persona.relationship_status,
      education: persona.education,
      buzzwords: persona.buzzwords,
      personality_01: persona.personality_01,
      personality_02: persona.personality_02,
      personality_03: persona.personality_03,
      personality_04: persona.personality_04,
      motivation: persona.motivation,
      goals: persona.goals,
      pain_points: persona.pain_points,
      skill_01: persona.skill_01,
      skill_02: persona.skill_02,
      skill_03: persona.skill_03,
      metadata: {},
    }),
  })

  if (!res.ok) {
    throw new Error('Failed to create persona')
  }

  return await res.json()
}

