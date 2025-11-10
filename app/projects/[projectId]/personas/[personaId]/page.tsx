'use client'

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ApiResponse, Persona } from "@/lib/types/database";
import { renderToStaticMarkup } from "react-dom/server";
import ProgressBar from "@/components/ui/progress-bar";
import { Briefcase, Cake, GraduationCap, Heart, MapPin, RotateCcw, User } from "lucide-react";
import DottedRating from "@/components/ui/dotted-rating";
import BulletText from "@/components/ui/bullet-text";
import EditableField from "@/components/personas/editable_field";
import SaveToast from "@/components/ui/save-toast";

export default function PersonaDetailPage() {
  const [persona, setPersona] = useState<Persona>();
  const [loadingPersonas, setLoadingPersonas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const params = useParams<{ projectId: string; personaId: string }>();

  const [editablePersona, setEditablePersona] = useState({ ...persona });

  const [showToast, setShowToast] = useState(false);

  const handleChange = (key: string, value: any) => {
    setEditablePersona((prev) => ({ ...prev, [key]: value }));
  };

  const isUnchanged = JSON.stringify(persona) === JSON.stringify(editablePersona);

  const handleCopyToOriginal = async () => {
    
    try{
      /* SAVE */
      await updatePersona(params.projectId, params.personaId, editablePersona);
      /* UPDATE */
      setPersona({ ...(editablePersona as Persona) });
      setShowToast(true);
    }catch{
      console.log("Error saving Persona")
    }
  };

  useEffect(() => {
    if (!params?.projectId || !params?.personaId) return;

    setLoadingPersonas(true);
    fetchPersona(params.projectId, params.personaId)
      .then((fetchedPersona) => setPersona(fetchedPersona))
      .catch((err) => setError(err.message))
      .finally(() => {
        setLoadingPersonas(false);
       });
  }, [params.projectId, params.personaId]);

  useEffect(() => {
    if (persona) {
      setEditablePersona({ ...persona });
    }
  }, [persona]);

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

  const handlePrint = () => {
    console.log("To PDF");

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    console.log(persona?.photo_url);

    const pdfHTML = renderToStaticMarkup(<PersonaPDF persona={persona!} />);

    //PDF-VERSION
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Persona-PDF</title>
          <link rel="stylesheet" href="/styles/persona-pdf.css" />
          </head>
        <body>
        ${pdfHTML}
        </body>
      </html>
    `);

    printWindow.document.close();

    const stylesheet = printWindow.document.querySelector('link[rel="stylesheet"]');

    stylesheet!.addEventListener("load", () => {
      printWindow.document.fonts.ready.then(() => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      });
    });

  };

  return (
    <div className="p-8">
      <Button variant="ghost" onClick={() => router.back()}>
        ← Back
      </Button>

      <p className="text-muted-foreground">Persona ID: {params.personaId}</p>

      <Button onClick={handlePrint} className="my-4">
        Download PDF
      </Button>

      {/* EDIT VERSION */}
      <div className="p-4 flex-1">
        <h2 className="text-lg font-bold mb-2">Editable Persona</h2>

      <div className="divide-y">

        <div className="w-full p-4">
        <div className="p-4">
        {persona?.photo_url && (
          <img
            src={persona.photo_url}
            alt={`${persona.name}'s photo`}
            className="w-32 h-32 object-cover rounded-full mb-4"
          />
        )}
      </div>
        <label className="block mb-2">
          Photo URL:
          <input
            type="text"
            value={editablePersona.photo_url || ""}
            onChange={(e) => handleChange("photo_url", e.target.value)}
            className="border p-1 w-full"
          />
        </label>
        </div>

        

          <div className="p-4">
            <h1 className="text-lg font-bold">Bio</h1>

            <div className="flex w-full">
              <div className="w-1/2 pr-4">

                <div className="w-full">
                  <label className="block mb-1">Name</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editablePersona.name || ""}
                      onChange={(e) => handleChange("name", e.target.value)}
                      className="border p-1 w-full rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleChange("name", persona?.name)}
                      disabled={editablePersona.name === persona?.name}
                      className={`border rounded-full p-2 transition ${editablePersona.name === persona?.name
                          ? "hidden"
                          : "bg-transparent hover:bg-gray-700"
                        }`}
                      title="Reset"
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                </div>

              </div>
              <div className="w-1/2 pl-4">
                <div className="w-full">
                  <label className="block mb-1">Persona-Role</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editablePersona.role || ""}
                      onChange={(e) => handleChange("role", e.target.value)}
                      className="border p-1 w-full rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleChange("role", persona?.role)}
                      className={`border rounded-full p-2 transition ${editablePersona.role === persona?.role
                          ? "hidden"
                          : "bg-transparent hover:bg-gray-700"
                        }`}
                      title="Reset"
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex divide-x w-full pt-4">
              <div className="w-1/2 pr-4">
                <EditableField
                  label="Age"
                  icon={Cake}
                  field="age"
                  editablePersona={editablePersona}
                  persona={persona}
                  handleChange={handleChange}
                />
                <EditableField
                  label="Occupation"
                  icon={Briefcase}
                  field="occupation"
                  editablePersona={editablePersona}
                  persona={persona}
                  handleChange={handleChange}
                />
                <EditableField
                  label="Gender"
                  icon={User}
                  field="gender"
                  editablePersona={editablePersona}
                  persona={persona}
                  handleChange={handleChange}
                />
              </div>
              <div className="w-1/2 pl-4">
                <EditableField
                  label="Location"
                  icon={MapPin}
                  field="location"
                  editablePersona={editablePersona}
                  persona={persona}
                  handleChange={handleChange}
                />
                <EditableField
                  label="Education"
                  icon={GraduationCap}
                  field="education"
                  editablePersona={editablePersona}
                  persona={persona}
                  handleChange={handleChange}
                />
                <EditableField
                  label="Relationship-Status"
                  icon={Heart}
                  field="relationship_status"
                  editablePersona={editablePersona}
                  persona={persona}
                  handleChange={handleChange}
                />
              </div>
            </div>
          </div>

       
          <div className="w-full p-4">


            <label className="block mb-2">
              Buzzwords:
              <input
                type="text"
                value={(editablePersona.buzzwords || []).join(", ")}
                onChange={(e) =>
                  handleChange(
                    "buzzwords",
                    e.target.value.split(",").map((s) => s.trim())
                  )
                }
                className="border p-1 w-full"
              />
            </label>

          </div>

        <div className="p-4">
        {[1, 2, 3, 4].map((i) => (
          <label key={i} className="block mb-2">
            Personality {i} ({(editablePersona as any)[`personality_0${i}`] || 0}):
            <input
              type="range"
              min={0}
              max={100}
              value={(editablePersona as any)[`personality_0${i}`] || 0}
              onChange={(e) => handleChange(`personality_0${i}`, Number(e.target.value))}
              className="w-full"
            />
          </label>
        ))}
        </div>

        <div className="p-4">
        <label className="block mb-2">
          Motivation:
          <input
            type="text"
            value={editablePersona.motivation || ""}
            onChange={(e) => handleChange("motivation", e.target.value)}
            className="border p-1 w-full"
          />
        </label>
        </div>

        <div className="p-4">
        <label className="block mb-2">
          Goals:
          <input
            type="text"
            value={(editablePersona.goals || []).join(", ")}
            onChange={(e) =>
              handleChange(
                "goals",
                e.target.value.split(",").map((s) => s.trim())
              )
            }
            className="border p-1 w-full"
          />
        </label>
        </div>

        <div className="p-4">
        <label className="block mb-2">
          Pain-Points:
          <input
            type="text"
            value={(editablePersona.pain_points || []).join(", ")}
            onChange={(e) =>
              handleChange(
                "pain_points",
                e.target.value.split(",").map((s) => s.trim())
              )
            }
            className="border p-1 w-full"
          />
        </label>
        </div>


        <div className="p-4">
        {[1, 2, 3].map((i) => (
          <label key={i} className="block mb-2">
            Skill {i} ({(editablePersona as any)[`skill_0${i}`] || 0}):
            <input
              type="range"
              min={0}
              max={10}
              value={(editablePersona as any)[`skill_0${i}`] || 0}
              onChange={(e) => handleChange(`skill_0${i}`, Number(e.target.value))}
              className="w-full"
            />
          </label>
        ))}
        </div>

        </div>

      </div>

      <Button
      onClick={handleCopyToOriginal}
      disabled={isUnchanged}
      className={`my-4 ${
        isUnchanged
          ? "bg-gray-400 text-white cursor-not-allowed"
          : "bg-blue-500 text-white hover:bg-blue-600"
      }`}
    >
      Save Changes
    </Button>


      <SaveToast
        open={showToast}
        message="Persona saved"
        duration={3000}
        onClose={() => setShowToast(false)}
      />

    </div>




  );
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


  function PersonaPDF({ persona }: { persona: Persona }) {
    const items = [
      { Icon: Cake, label: persona.age },
      { Icon: MapPin, label: persona.location },
      { Icon: Briefcase, label: persona.occupation },
      { Icon: GraduationCap, label: persona.education },
      { Icon: User, label: persona.gender },
      { Icon: Heart, label: persona.relationship_status },
    ];

    return (
      <div
        style={{
          display: "flex",
          height: "100%",
          fontFamily: "Unit Slab Light",
          fontWeight: 400
          //border: "1px solid black",
        }}
      >
        {/* Left Column */}
        <div
          style={{
            flex: 1,
            padding: "20px",
          }}
        >
          {persona.photo_url && (
            <div style={{ textAlign: "center", marginBottom: "16px" }}>
            <img
              src={persona.photo_url}
              alt={persona.name}
              style={{
                width: "200px",
                height: "200px",
                objectFit: "cover",
                borderRadius: "50%",
                marginBottom: "16px",
              }}
            />
            </div>
          )}
  
          <h1 style={
          {
            fontFamily: '"Unit Slab Bold Italic"',
            fontWeight: 400
          }}
          >{persona.name}</h1>
          <h2
          style={{
            color: "#DC3C05"
          }}
          >{persona.role}</h2>
  
          <h2>About</h2>

          <div className="profile-grid">
            {items.map(({ Icon, label }, index) => (
              <div className="profile-item" key={index}>
                <div className="icon-circle">
                  <Icon size={20} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* <p>{persona.bio}</p> */}
          <div style={{ marginTop: "30px" }}>
            {persona.buzzwords?.filter(Boolean).map((buzzword, index) => (
              <div key={index} className="buzzwords">
                {buzzword}
              </div>
            ))}
          </div>

          
          <h2>Personality</h2>
          
          <ProgressBar style={{ marginBottom: "20px" }} progress={persona.personality_01} leftLabel="Introvert" rightLabel="Extrovert" height="12px"/>
          <ProgressBar style={{ marginBottom: "20px" }} progress={persona.personality_02} leftLabel="Thinking" rightLabel="Feeling" height="12px"/>
          <ProgressBar style={{ marginBottom: "20px" }} progress={persona.personality_03} leftLabel="Intuitive" rightLabel="Observant" height="12px"/>
          <ProgressBar progress={persona.personality_04} leftLabel="Intuitive" rightLabel="Observant" height="12px"/>

        </div>


        
  
        {/* Divider */}
        <div
          style={{
            width: "2px",
            backgroundColor: "#D8D7D7",
            borderRadius: "9999px", // fully rounded ends
            alignSelf: "stretch", // fills full column height
            margin: "0 10px", // spacing between columns
          }}
        ></div>

  
        {/* Right Column */}
        <div
          style={{
            flex: 1,
            padding: "20px",
          }}
        >
          <h2>Motivations</h2>
          <p style={{ fontSize: "20px" }}>{persona.motivation}</p>

          <h2>Goals</h2>
          {/* <p>{persona.goals}</p> */}
          <div style={{ fontSize: "20px" }}>
            {persona.goals?.filter(Boolean).map((goal) => (
              <BulletText key={goal} text={goal} />
            ))}

            {/* <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." /> */}
          </div>
  
          <h2>Pain Points</h2>
          <div style={{ fontSize: "20px" }}>
            {persona.pain_points?.filter(Boolean).map((point) => (
              <BulletText key={point} text={point} />
            ))}

            {/* <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." /> */}
          </div>
          {/* <p>{persona.pain_points}</p> */}
  
          <h2>Technical Skills</h2>
          <DottedRating style={{ marginBottom: "20px" }} progress={persona.skill_01} leftLabel="Introvert" rightLabel="Extrovert" height="20px" />
          <DottedRating style={{ marginBottom: "20px" }} progress={persona.skill_02} leftLabel="Introvert" rightLabel="Extrovert" height="20px" />
          <DottedRating progress={persona.skill_03} leftLabel="Introvert" rightLabel="Extrovert" height="20px" />

        </div>
      </div>
    );
  }
  

  async function updatePersona(projectId: string, personaId: string, updatedData: any) {
    const response = await fetch(`/api/projects/${projectId}/personas/${personaId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updatedData),
    });
  
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update persona: ${errorText}`);
    }
  
    return response.json();
  }
  