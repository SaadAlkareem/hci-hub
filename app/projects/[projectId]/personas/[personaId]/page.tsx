'use client'

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ApiResponse, Persona } from "@/lib/types/database";
import { renderToStaticMarkup } from "react-dom/server";
import ProgressBar from "@/components/ui/progress-bar";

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
      <html>
        <head>
          <title></title>
          </head>
        <body>
        <style>
        @font-face {
          font-family: "Unit Slab Bold Italic";
          src: url("/fonts/UnitSlabWebPro-BoldIta W01 Rg.ttf") format("truetype");
          font-weight: 700;
          font-style: italic;
          font-display: swap;
        }
        @font-face {
          font-family: "Unit Slab Light";
          src: url("/fonts/UnitSlabWebW06-Light.ttf") format("truetype");
          font-weight: 400;
          font-display: swap;
          font-style: normal;
        }
        @font-face {
          font-family: "Unit Medium";
          src: url("/fonts/Unit-Medium.ttf") format("truetype");
          font-weight: 400;
          font-display: swap;
          font-style: normal;
        }
        h2 {
          font-family: "Unit Medium";
          font-weight: 400;
        }
        </style>
        ${pdfHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    document.fonts.ready.then(() => {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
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
            <img
              src={persona.photo_url}
              alt={persona.name}
              style={{
                width: "128px",
                height: "128px",
                objectFit: "cover",
                borderRadius: "50%",
                marginBottom: "16px",
              }}
            />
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
          <p>{persona.bio}</p>
  
          <div
            className="buzzwords"
            style={{
              backgroundColor: "#EEEEEE",
              borderRadius: "30px",
              padding: "5px 10px",
              display: "inline-block",
              marginRight: "5px",
            }}
          >
            Helpful
          </div>
          <div
            className="buzzwords"
            style={{
              backgroundColor: "#EEEEEE",
              borderRadius: "30px",
              padding: "5px 10px",
              display: "inline-block",
              marginRight: "5px",
            }}
          >
            Assertive
          </div>

          <h2>Personality</h2>
          <ProgressBar progress={45} leftLabel="Introvert" rightLabel="Extrovert" />
          <ProgressBar progress={15} leftLabel="Thinking" rightLabel="Feeling" />
          <ProgressBar progress={90} leftLabel="Intuitive" rightLabel="Observant" />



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

          <h2>Goals</h2>
          <p>{persona.goals}</p>
  
          <h2>Pain Points</h2>
          <p>{persona.pain_points}</p>
  
          <h2>Technical Skills</h2>
          <p>Internet</p>
          <p>Social Networks</p>
          <p>Online Shopping</p>
        </div>
      </div>
    );
  }
  