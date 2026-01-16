# HCI Hub - Poster Inhalte

> Dieses Dokument enthält alle Texte für das Messeposter. Die Abschnitte entsprechen typischen Poster-Feldern.

---

## TITEL

**HCI Hub: Die integrierte Plattform für Human-Centered Design**

### Untertitel
Eine webbasierte Lösung zur Planung, Dokumentation und Durchführung von HCI-Projekten nach ISO 9241-210

---

## PROBLEM / MOTIVATION

### Herausforderungen im HCI-Studium und der UX-Praxis

- **Fragmentierte Werkzeuge**: Studierende und Praktiker nutzen verschiedene Tools (Figma, Miro, Excel, Word) ohne Verbindung untereinander
- **Fehlende methodische Führung**: Unsicherheit darüber, welche HCI-Methoden in welcher Projektphase angewendet werden sollen
- **Verstreute Dokumentation**: Design-Entscheidungen und Artefakte sind schwer nachvollziehbar
- **Keine Verbindung zwischen Artefakten**: Personas, User Stories und Journey Maps existieren isoliert voneinander
- **Mangelnde Kollaborationsmöglichkeiten**: Teamarbeit erfordert manuelle Koordination

---

## LÖSUNG / KONZEPT

### HCI Hub - Die Antwort auf fragmentierte Design-Workflows

HCI Hub ist eine umfassende webbasierte Plattform, die speziell für HCI- und UX-Design-Studierende sowie Praktiker entwickelt wurde. Die Plattform führt alle Aspekte des Human-Centered Design Prozesses gemäß ISO 9241-210 zusammen:

**Vier Kernphasen nach ISO 9241-210:**
1. **Nutzungskontext verstehen** - Forschung und Analyse
2. **Anforderungen spezifizieren** - Nutzerbedürfnisse definieren
3. **Gestaltungslösungen entwickeln** - Wireframes, Mockups, Prototypen
4. **Evaluieren** - Lösungen gegen Anforderungen prüfen

---

## HAUPTFUNKTIONEN

### 1. Personas-Management
- Template-basierter Persona-Builder
- Demografische und psychografische Daten
- Persönlichkeitsdimensionen und Skills-Bewertung
- KI-gestützte Persona-Generierung
- Foto-Upload Integration

### 2. User Stories
- Standardformat: "Als [Rolle] möchte ich [Aktion], um [Nutzen]"
- Akzeptanzkriterien und Prioritäten (Low bis Critical)
- Story Points und Status-Tracking
- Drag-and-Drop Sortierung
- KI-unterstützte Generierung

### 3. User Journey Maps
- Visueller Journey-Builder mit Drag-and-Drop
- Emotionskurven-Visualisierung (1-5 Skala)
- Journey-Phasen mit Actions, Thoughts, Pain Points, Opportunities
- KI-generierte Journey-Stages aus Persona/Story-Kontext

### 4. Wireframes & Mockups
- Wireframe-Viewer für Low-Fidelity Designs
- Mockup-Galerie für High-Fidelity Prototypen
- Figma-Integration (eingebettete Links)
- Datei-Upload (Bilder, PDFs)
- Fullscreen-Ansicht und Download

### 5. Team-Kollaboration
- Einladungen per E-Mail oder Link
- Rollenbasierte Zugriffskontrolle (Owner, Admin, Editor, Viewer)
- Echtzeit-Benachrichtigungen
- Gemeinsame Artefakt-Bearbeitung

### 6. KI-Unterstützung (OpenAI Integration)
- Automatische Persona-Generierung
- Journey Map-Erstellung aus Kontext
- Projekt-Beschreibungen optimieren
- Qualitätsprüfungen und Vorschläge

---

## TECHNOLOGIE-STACK

### Frontend
| Technologie | Beschreibung |
|-------------|--------------|
| Next.js 15 | React-Framework mit Turbopack |
| React 19 | UI-Bibliothek |
| TypeScript 5 | Typsichere Entwicklung |
| Tailwind CSS 4 | Utility-First Styling |
| shadcn/ui | UI-Komponenten (Radix UI) |
| ReactFlow | Interaktive Visualisierungen |
| TanStack Query | Server-State Management |

### Backend
| Technologie | Beschreibung |
|-------------|--------------|
| Supabase | PostgreSQL Datenbank |
| Supabase Auth | Authentifizierung |
| Supabase Storage | Datei-Speicherung |
| OpenAI API | KI-Integration (GPT-4o) |

### Deployment
| Technologie | Beschreibung |
|-------------|--------------|
| Docker | Containerisierung |
| Vercel | Frontend Hosting |
| GitHub Actions | CI/CD Pipeline |

---

## ARCHITEKTUR-ÜBERSICHT

```
┌─────────────────────────────────────────────────────────┐
│                    HCI Hub Frontend                      │
│              (Next.js 15 + React 19 + TS)               │
├─────────────────────────────────────────────────────────┤
│  Dashboard  │  Personas  │  Stories  │  Journeys  │ ... │
├─────────────────────────────────────────────────────────┤
│                   API Routes (Next.js)                   │
├──────────────────┬──────────────────┬───────────────────┤
│   Supabase       │   OpenAI API     │   Supabase        │
│   (Database)     │   (AI Features)  │   (Auth/Storage)  │
└──────────────────┴──────────────────┴───────────────────┘
```

---

## SCREENSHOTS / VISUALISIERUNGEN

> Hinweis: Füge hier Screenshots der folgenden Bereiche ein:

1. **Dashboard** - Projektübersicht mit Phasen-Navigation
2. **Personas-Seite** - Persona-Karten und Detailansicht
3. **User Stories** - Kanban-ähnliche Story-Verwaltung
4. **Journey Map** - Emotionskurve und Phasen-Visualisierung
5. **Team-Verwaltung** - Mitglieder und Einladungen

---

## ZIELGRUPPEN

### Primäre Nutzer
- **Master-Studierende** in HCI, UX Design, Digital Design
- **UX-Praktiker** mit Dokumentationsbedarf
- **Design-Teams** in akademischen Settings
- **HCI-Dozenten** für Methodenlehre

### Anwendungsfälle
- Semesterprojekte im HCI-Studium
- Design Sprints und Workshops
- Bachelor-/Masterarbeiten
- Team-basierte Design Challenges
- Freiberufliche UX-Projekte (ISO-konform)

---

## BESONDERE MERKMALE

| Merkmal | Beschreibung |
|---------|--------------|
| **ISO 9241-210** | Explizit an internationalem Standard ausgerichtet |
| **KI-Enhanced** | Intelligente Assistenz ohne kritisches Denken zu ersetzen |
| **Integriert** | Eine Plattform für alle HCI-Artefakte |
| **Akademisch** | Speziell für Lern- und Lehrkontext entwickelt |
| **Open-Source** | Docker-Container und GitHub-basiert |
| **Kollaborativ** | Echtzeit-Teamarbeit mit Supabase |

---

## AUSBLICK / NÄCHSTE SCHRITTE

- [ ] Echtzeit-Kollaboration (mehrere Nutzer gleichzeitig)
- [ ] PDF-Export für alle Artefakte
- [ ] Erweiterte KI-Funktionen (Design-Feedback)
- [ ] Mobile App Version
- [ ] Integration weiterer Design-Tools
- [ ] Accessibility-Prüfungen

---

## TEAM / KONTAKT

> Füge hier Informationen zu den Projektbeteiligten ein:

**Projektteam:**
- [Name 1] - [Rolle]
- [Name 2] - [Rolle]
- [Name 3] - [Rolle]

**Kontakt:**
- GitHub: github.com/SaadAlkareem/hci-hub
- E-Mail: [kontakt@email.de]

**Betreuung:**
- [Betreuer Name]
- [Institution/Hochschule]

---

## QR-CODE

> Füge einen QR-Code ein, der zur Live-Demo oder zum Repository führt:
- Demo: [URL zur Anwendung]
- Repository: https://github.com/SaadAlkareem/hci-hub

---

## KURZ-ZUSAMMENFASSUNG (für Banner/Header)

**HCI Hub** vereint Personas, User Stories, Journey Maps, Wireframes und Mockups in einer ISO 9241-210-konformen Plattform mit KI-Unterstützung für effektive Team-Kollaboration im Human-Centered Design Prozess.

---

## STICHWORTE / TAGS

`Human-Centered Design` | `ISO 9241-210` | `UX Design` | `Next.js` | `React` | `Supabase` | `OpenAI` | `Personas` | `User Stories` | `Journey Maps` | `Kollaboration` | `KI-Assistenz`
