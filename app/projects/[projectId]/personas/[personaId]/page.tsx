'use client'

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ApiResponse, Persona } from "@/lib/types/database";
import { renderToStaticMarkup } from "react-dom/server";
import ProgressBar from "@/components/ui/progress-bar";
import { Briefcase, Cake, GraduationCap, Heart, MapPin, User } from "lucide-react";
import DottedRating from "@/components/ui/dotted-rating";
import BulletText from "@/components/ui/bullet-text";

export default function PersonaDetailPage() {
  const [persona, setPersona] = useState<Persona>();
  const [loadingPersonas, setLoadingPersonas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const params = useParams<{ projectId: string; personaId: string }>();

  useEffect(() => {
    if (!params?.projectId || !params?.personaId) return;

    setLoadingPersonas(true);
    fetchPersona(params.projectId, params.personaId)
      .then((fetchedPersona) => setPersona(fetchedPersona))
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

  const handlePrint = () => {
    const content = document.querySelector(".to-pdf");
    if (!content) return;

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
      <div className="to-pdf border p-4 rounded">
        {persona?.photo_url && (
          <img
            src={persona.photo_url}
            alt={`${persona.name}'s photo`}
            className="w-32 h-32 object-cover rounded-full mb-4"
          />
        )}
        <h1
        style={{
          fontFamily: '"Unit Slab Bold Italic"'
        }}
        >{persona?.name}</h1>
        <h1>{persona?.age}</h1>
        <h1>{persona?.bio}</h1>
        <h1>{persona?.goals}</h1>
        <h1>{persona?.pain_points}</h1>
        <h1>{persona?.occupation}</h1>

        <ProgressBar progress={15} leftLabel="Start" rightLabel="End" />

      </div>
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
      { Icon: Cake, label: "27" },
      { Icon: MapPin, label: "London" },
      { Icon: Briefcase, label: "CEO" },
      { Icon: GraduationCap, label: "Bachelors" },
      { Icon: User, label: "Male" },
      { Icon: Heart, label: "Single" },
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
          >Persona role</h2>
  
          <h2>About</h2>

          <div className="profile-grid">
            {items.map(({ Icon, label }) => (
              <div className="profile-item" key={label}>
                <div className="icon-circle">
                  <Icon size={20} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* <p>{persona.bio}</p> */}
          <div style={{ marginTop: "30px" }}>
            <div className="buzzwords">Helpful</div>
            <div className="buzzwords">Assertive</div>
            <div className="buzzwords">Strong</div>
            <div className="buzzwords">Shy</div>
            <div className="buzzwords">Direct</div>
          </div>
          
          <h2>Personality</h2>
          
          <ProgressBar style={{ marginBottom: "20px" }} progress={45} leftLabel="Introvert" rightLabel="Extrovert" height="12px"/>
          <ProgressBar style={{ marginBottom: "20px" }} progress={15} leftLabel="Thinking" rightLabel="Feeling" height="12px"/>
          <ProgressBar style={{ marginBottom: "20px" }} progress={90} leftLabel="Intuitive" rightLabel="Observant" height="12px"/>
          <ProgressBar progress={80} leftLabel="Intuitive" rightLabel="Observant" height="12px"/>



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
          <p>{persona.goals}</p>
          <p>{persona.goals}</p>
          <p>{persona.goals}</p>

          <h2>Goals</h2>
          {/* <p>{persona.goals}</p> */}
          <div style={{ fontSize: "20px" }}>
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
          </div>
  
          <h2>Pain Points</h2>
          <div style={{ fontSize: "20px" }}>
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
            <BulletText text="This is an important point." />
          </div>
          {/* <p>{persona.pain_points}</p> */}
  
          <h2>Technical Skills</h2>
          <DottedRating style={{ marginBottom: "20px" }} progress={6} leftLabel="Introvert" rightLabel="Extrovert" height="20px" />
          <DottedRating style={{ marginBottom: "20px" }} progress={8} leftLabel="Introvert" rightLabel="Extrovert" height="20px" />
          <DottedRating progress={7} leftLabel="Introvert" rightLabel="Extrovert" height="20px" />

        </div>
      </div>
    );
  }
  