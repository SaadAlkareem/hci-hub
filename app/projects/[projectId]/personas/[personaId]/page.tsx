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

import styles from '@/components/personas/persona_detail_page.module.css';

export default function PersonaDetailPage() {
  const params = useParams<{ projectId: string; personaId: string }>();
  const router = useRouter();

  const [persona, setPersona] = useState<Persona>();
  const [loadingPersonas, setLoadingPersonas] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editablePersona, setEditablePersona] = useState({ ...persona });
  const [showToast, setShowToast] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const [scale, setScale] = useState(1);

  var mult = 3.3;
  var height = 290 * mult;
  var width = 225 * mult;

  useEffect(() => {
    const updateScale = () => {
      const newScale = (window.innerHeight / height) * 0.75;
      setScale(newScale);
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [height]);


  const handleChange = (key: string, value: any) => {
    setEditablePersona((prev) => ({ ...prev, [key]: value }));
  };

  const isUnchanged = JSON.stringify(persona) === JSON.stringify(editablePersona);

  const handleCopyToOriginal = async () => {
    try {
      /* SAVE */
      await updatePersona(params.projectId, params.personaId, editablePersona);
      /* UPDATE */
      setPersona({ ...(editablePersona as Persona) });
      setShowToast(true);
    } catch {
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

    const pdfHTML = renderToStaticMarkup(<PersonaPDF persona={editablePersona!} isPDF={true} />);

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


  const tabs = ["Profile", "Overview", "Personality", "Motivation"];
  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return <ProfileTab persona={persona} editablePersona={editablePersona} handleChange={handleChange} />;
      case 1:
        return <OverviewTab persona={persona} editablePersona={editablePersona} handleChange={handleChange} />;
      case 2:
        return <PersonalityTab persona={persona} editablePersona={editablePersona} handleChange={handleChange} />;
      case 3:
        return <MotivationTab persona={persona} editablePersona={editablePersona} handleChange={handleChange} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-8">
      <Button variant="ghost" onClick={() => router.back()}>
        ← Back
      </Button>

      <div className="flex w-full h-full p-8">
        <div className="flex-1 p-5">

          {/* Tabs */}
          <div className="flex border-b border-gray-300 mb-4">
            {tabs.map((tab, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`px-4 py-2 -mb-px border-b-2 font-medium ${activeTab === index
                    ? "border-blue-500 text-blue-500"
                    : "border-transparent text-gray-600 hover:text-gray-800"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto">{renderTabContent()}</div>

          {/* <p className="text-muted-foreground">Persona ID: {params.personaId}</p> */}

          <Button onClick={handlePrint} className="my-4">
            Download PDF
          </Button>

          <Button
            onClick={handleCopyToOriginal}
            disabled={isUnchanged}
            className={`my-4 ${isUnchanged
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
        <div
          style={{
            width: width * scale + "px",
          }}
        >
          <div
            style={{
              width: width + "px",
              height: height + "px",
              backgroundColor: "white",
              padding: "30px",
              color: "black",
              boxShadow: "20px 20px 0px 0px rgba(200, 200, 200, 1)",
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              boxSizing: "border-box",
            }}
          >
            <PersonaPDF persona={editablePersona!} />
          </div>
        </div>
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


  function PersonaPDF({ persona,isPDF = false }: { persona: any,isPDF?: boolean  }) {
    if(!persona)return;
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
          fontWeight: 400,
          fontSize: "17px"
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
            fontWeight: 400,
            fontSize: "33px"
          }}
          >{persona.name}</h1>
          <h2
          style={{
            color: "#DC3C05"
          }}
          className={styles.unitMedium}
          >{persona.role}</h2>
  
          <h2 className={styles.unitMedium}>About</h2>

          <div className={`${isPDF ? 'profile-grid' : styles.profileGrid}`}>
            {items.map(({ Icon, label }, index) => (
              <div className={`${isPDF ? 'profile-item' : styles.profileItem}`}
                key={index}>
                <div className={`${isPDF ? 'icon-circle' : styles.iconCircle}`}>
                  <Icon size={20} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "30px" }}>
            {persona.buzzwords?.filter(Boolean).map((buzzword: string | null | undefined, index: number | null | undefined) => (
              <div key={index} className={`${isPDF ? 'buzzwords' : styles.buzzwords}`}>
                {buzzword}
              </div>
            ))}
          </div>

          <h2 className={styles.unitMedium}>Personality</h2>
          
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
            borderRadius: "9999px", 
            alignSelf: "stretch", 
            margin: "0 10px",
          }}
        ></div>

  
        {/* Right Column */}
        <div
          style={{
            flex: 1,
            padding: "20px",
          }}
        >
          <h2 className={styles.unitMedium}>Motivations</h2>
          <p style={{ fontSize: "20px" }}>{persona.motivation}</p>

          <h2 className={styles.unitMedium}>Goals</h2>

          <div style={{ fontSize: "20px" }}>
            {persona.goals?.filter(Boolean).map((goal: string) => (
              <BulletText key={goal} text={goal} />
            ))}

          </div>
  
          <h2 className={styles.unitMedium}>Pain Points</h2>
          <div style={{ fontSize: "20px" }}>
            {persona.pain_points?.filter(Boolean).map((point: string) => (
              <BulletText key={point} text={point} />
            ))}

          </div>
  
          <h2 className={styles.unitMedium}>Technical Skills</h2>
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


  function ProfileTab({ persona,editablePersona,handleChange }: { persona: any,editablePersona:any,handleChange:any }){
    if(!persona)return;

    const [customUrl, setCustomURL] = useState<string>();
    const [isValidImage, setIsValidImage] = useState<boolean>(true);

    useEffect(() => {
      if (!customUrl) {
        setIsValidImage(false);
        return;
      }

      const img = new Image();
      img.src = customUrl;
      img.onload = () => setIsValidImage(true);
      img.onerror = () => setIsValidImage(false);
    }, [customUrl]);

    useEffect(() => {
      if (!persona.photo_url.startsWith("/persona_default_images/")) {
        setCustomURL(persona.photo_url);
      } else {
        setCustomURL(undefined);
      }
    }, [persona.photo_url]);

    const defaultImages = [
      "young_man_tone0",
      "young_man_tone1",
      "young_man_tone2",
      "young_woman_tone0",
      "young_woman_tone1",
      "young_woman_tone2",
      "adult_man_tone0",
      "adult_man_tone1",
      "adult_man_tone2",
      "adult_woman_tone0",
      "adult_woman_tone1",
      "adult_woman_tone2",
      "old_man_tone0",
      "old_man_tone1",
      "old_man_tone2",
      "old_woman_tone0",
      "old_woman_tone1",
      "old_woman_tone2",
    ];

    const fallbackImage =
    "https://img.freepik.com/vektoren-kostenlos/blauer-kreis-mit-weissem-benutzer_78370-4707.jpg?semt=ais_hybrid&w=740&q=80";

    return <>
      <div className="grid grid-cols-6 gap-4">
  {defaultImages.map((img) => {
    const url = `/persona_default_images/${img}.png`;

    return (
      <button
        key={img}
        onClick={() => handleChange("photo_url", url)}
        className={`p-1 transition hover:opacity-80 rounded-full
          ${editablePersona.photo_url === url ? "border-2 [border-color:#DC3C05]" : "border-2 border-transparent"}`}
      >
        <div className="aspect-square w-full rounded-full overflow-hidden">
          <img
            src={url}
            alt={img}
            className="w-full h-full object-cover rounded-full"
          />
        </div>
      </button>
    );
  })}
</div>


<div className="flex items-center gap-4 pt-5">
  <button
    key={customUrl}
    disabled={!isValidImage}
    onClick={() => isValidImage && handleChange("photo_url", customUrl)}
    className={`
      p-1 transition rounded-full flex-shrink-0
      ${isValidImage ? "hover:opacity-80 cursor-pointer" : "opacity-40 cursor-not-allowed"}
      ${
        editablePersona.photo_url === customUrl && isValidImage
          ? "border-2 [border-color:#DC3C05]"
          : "border-2 border-transparent"
      }
    `}
    style={{ width: "calc((100% - 5 * 1rem) / 6)" }}
  >
    <div className="aspect-square rounded-full overflow-hidden">
      <img
        src={isValidImage && customUrl ? customUrl : fallbackImage}
        alt="custom avatar"
        className="w-full h-full object-cover rounded-full"
      />
    </div>
  </button>

  <input
    type="text"
    value={customUrl || ""}
    onChange={(e) => setCustomURL(e.target.value)}
    className="border p-2 w-full rounded"
    placeholder="Custom URL"
  />
</div>


    </>;
  }

  function MotivationTab({ persona,editablePersona,handleChange }: { persona: any,editablePersona:any,handleChange:any }){
    return <><div className="p-4">
      <label className="block mb-2">
        Motivation:
        <input
          type="text"
          value={editablePersona.motivation || ""}
          onChange={(e) => handleChange("motivation", e.target.value)}
          className="border p-1 w-full" />
      </label>
    </div><div className="p-4">
        <label className="block mb-2">
          Goals:
          <input
            type="text"
            value={(editablePersona.goals || []).join(", ")}
            onChange={(e) => handleChange(
              "goals",
              e.target.value.split(",").map((s) => s.trim())
            )}
            className="border p-1 w-full" />
        </label>
      </div><div className="p-4">
        <label className="block mb-2">
          Pain-Points:
          <input
            type="text"
            value={(editablePersona.pain_points || []).join(", ")}
            onChange={(e) => handleChange(
              "pain_points",
              e.target.value.split(",").map((s) => s.trim())
            )}
            className="border p-1 w-full" />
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
              className="w-full accent-[#DC3C05]" />
          </label>
        ))}
      </div></>
  }
  
  function PersonalityTab({ persona,editablePersona,handleChange }: { persona: any,editablePersona:any,handleChange:any })
  {
    return <>
    <div className="w-full p-4">
      <label className="block mb-2">
        Buzzwords:
        <input
          type="text"
          value={(editablePersona.buzzwords || []).join(", ")}
          onChange={(e) => handleChange(
            "buzzwords",
            e.target.value.split(",").map((s) => s.trim())
          )}
          className="border p-1 w-full" />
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
              className="w-full accent-[#DC3C05]" />
          </label>
        ))}
      </div>
      </>
  }
  function OverviewTab({ persona,editablePersona,handleChange }: { persona: any,editablePersona:any,handleChange:any }) {
    return <><div className="p-4">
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
                  className="border p-1 w-full rounded" />
                <button
                  type="button"
                  onClick={() => handleChange("name", persona?.name)}
                  disabled={editablePersona.name === persona?.name}
                  className={`border rounded-full p-2 transition ${editablePersona.name === persona?.name
                    ? "hidden"
                    : "bg-transparent hover:bg-gray-700"}`}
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
                  className="border p-1 w-full rounded" />
                <button
                  type="button"
                  onClick={() => handleChange("role", persona?.role)}
                  className={`border rounded-full p-2 transition ${editablePersona.role === persona?.role
                    ? "hidden"
                    : "bg-transparent hover:bg-gray-700"}`}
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
              handleChange={handleChange} />
            <EditableField
              label="Occupation"
              icon={Briefcase}
              field="occupation"
              editablePersona={editablePersona}
              persona={persona}
              handleChange={handleChange} />
            <EditableField
              label="Gender"
              icon={User}
              field="gender"
              editablePersona={editablePersona}
              persona={persona}
              handleChange={handleChange} />
          </div>
          <div className="w-1/2 pl-4">
            <EditableField
              label="Location"
              icon={MapPin}
              field="location"
              editablePersona={editablePersona}
              persona={persona}
              handleChange={handleChange} />
            <EditableField
              label="Education"
              icon={GraduationCap}
              field="education"
              editablePersona={editablePersona}
              persona={persona}
              handleChange={handleChange} />
            <EditableField
              label="Relationship-Status"
              icon={Heart}
              field="relationship_status"
              editablePersona={editablePersona}
              persona={persona}
              handleChange={handleChange} />
          </div>
        </div>
      </div></>
  }