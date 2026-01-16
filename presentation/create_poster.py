"""
HCI Hub Poster Generator
Erstellt eine PPTX-Datei für das Messeposter
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# Poster-Größe (A0 Hochformat: 84.1 x 118.9 cm)
# Wir verwenden ein skaliertes Format für bessere Handhabung
POSTER_WIDTH = Inches(33.1)  # ~84cm
POSTER_HEIGHT = Inches(46.8)  # ~119cm

# Farben
PRIMARY_COLOR = RGBColor(0, 102, 204)  # Blau
SECONDARY_COLOR = RGBColor(51, 51, 51)  # Dunkelgrau
ACCENT_COLOR = RGBColor(0, 153, 76)  # Grün
WHITE = RGBColor(255, 255, 255)
LIGHT_GRAY = RGBColor(240, 240, 240)

def add_title_section(slide, prs):
    """Titel-Bereich oben"""
    # Hintergrund-Box für Titel
    title_box = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(0), Inches(0),
        POSTER_WIDTH, Inches(5)
    )
    title_box.fill.solid()
    title_box.fill.fore_color.rgb = PRIMARY_COLOR
    title_box.line.fill.background()

    # Haupttitel
    title = slide.shapes.add_textbox(Inches(1), Inches(1), POSTER_WIDTH - Inches(2), Inches(2))
    tf = title.text_frame
    p = tf.paragraphs[0]
    p.text = "HCI Hub"
    p.font.size = Pt(120)
    p.font.bold = True
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.CENTER

    # Untertitel
    subtitle = slide.shapes.add_textbox(Inches(1), Inches(3), POSTER_WIDTH - Inches(2), Inches(1.5))
    tf = subtitle.text_frame
    p = tf.paragraphs[0]
    p.text = "Die integrierte Plattform für Human-Centered Design"
    p.font.size = Pt(48)
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.CENTER

    # Tagline
    tagline = slide.shapes.add_textbox(Inches(1), Inches(4.2), POSTER_WIDTH - Inches(2), Inches(0.6))
    tf = tagline.text_frame
    p = tf.paragraphs[0]
    p.text = "Eine webbasierte Lösung zur Planung, Dokumentation und Durchführung von HCI-Projekten nach ISO 9241-210"
    p.font.size = Pt(28)
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.CENTER

def add_section_header(slide, x, y, width, text):
    """Fügt einen Abschnitts-Header hinzu"""
    header_box = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        x, y, width, Inches(0.8)
    )
    header_box.fill.solid()
    header_box.fill.fore_color.rgb = PRIMARY_COLOR
    header_box.line.fill.background()

    header = slide.shapes.add_textbox(x + Inches(0.2), y + Inches(0.15), width - Inches(0.4), Inches(0.5))
    tf = header.text_frame
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(32)
    p.font.bold = True
    p.font.color.rgb = WHITE
    return y + Inches(0.9)

def add_content_box(slide, x, y, width, height, content_lines, font_size=24):
    """Fügt eine Content-Box hinzu"""
    box = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        x, y, width, height
    )
    box.fill.solid()
    box.fill.fore_color.rgb = LIGHT_GRAY
    box.line.fill.background()

    textbox = slide.shapes.add_textbox(x + Inches(0.3), y + Inches(0.3), width - Inches(0.6), height - Inches(0.6))
    tf = textbox.text_frame
    tf.word_wrap = True

    for i, line in enumerate(content_lines):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.text = line
        p.font.size = Pt(font_size)
        p.font.color.rgb = SECONDARY_COLOR
        p.space_after = Pt(12)

def create_poster():
    """Erstellt das Poster"""
    prs = Presentation()
    prs.slide_width = POSTER_WIDTH
    prs.slide_height = POSTER_HEIGHT

    # Leere Folie
    blank_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(blank_layout)

    # Hintergrund
    background = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(0), Inches(0),
        POSTER_WIDTH, POSTER_HEIGHT
    )
    background.fill.solid()
    background.fill.fore_color.rgb = WHITE
    background.line.fill.background()

    # === TITEL ===
    add_title_section(slide, prs)

    # Spalten-Layout
    col_width = Inches(10)
    col1_x = Inches(0.5)
    col2_x = Inches(11.3)
    col3_x = Inches(22.1)
    start_y = Inches(5.5)

    # === SPALTE 1: Problem & Lösung ===

    # Problem
    y = add_section_header(slide, col1_x, start_y, col_width, "PROBLEM")
    add_content_box(slide, col1_x, y, col_width, Inches(5), [
        "• Fragmentierte Werkzeuge: Figma, Miro, Excel ohne Verbindung",
        "• Fehlende methodische Führung im Design-Prozess",
        "• Verstreute Dokumentation von Design-Entscheidungen",
        "• Keine Verbindung zwischen Personas, Stories und Journey Maps",
        "• Mangelnde Kollaborationsmöglichkeiten im Team"
    ], font_size=22)

    # Lösung
    y = add_section_header(slide, col1_x, start_y + Inches(6.2), col_width, "LÖSUNG")
    add_content_box(slide, col1_x, start_y + Inches(7.1), col_width, Inches(6), [
        "HCI Hub vereint alle Aspekte des Human-Centered Design:",
        "",
        "ISO 9241-210 Phasen:",
        "1. Nutzungskontext verstehen",
        "2. Anforderungen spezifizieren",
        "3. Gestaltungslösungen entwickeln",
        "4. Evaluieren gegen Anforderungen"
    ], font_size=22)

    # Zielgruppen
    y = add_section_header(slide, col1_x, start_y + Inches(13.5), col_width, "ZIELGRUPPEN")
    add_content_box(slide, col1_x, start_y + Inches(14.4), col_width, Inches(4.5), [
        "• Master-Studierende in HCI, UX Design",
        "• UX-Praktiker mit Dokumentationsbedarf",
        "• Design-Teams in akademischen Settings",
        "• HCI-Dozenten für Methodenlehre",
        "• Freiberufliche UX-Projekte (ISO-konform)"
    ], font_size=22)

    # === SPALTE 2: Features ===

    y = add_section_header(slide, col2_x, start_y, col_width, "HAUPTFUNKTIONEN")

    features = [
        ("Personas", "Template-basierter Builder mit KI-Generierung, Persönlichkeitsdimensionen, Skills"),
        ("User Stories", "Standardformat mit Akzeptanzkriterien, Prioritäten, Drag-and-Drop, KI-Unterstützung"),
        ("Journey Maps", "Visueller Builder mit Emotionskurven, Pain Points, Opportunities, KI-generiert"),
        ("Wireframes", "Low-Fidelity Design-Verwaltung mit Figma-Integration, Upload, Fullscreen"),
        ("Mockups", "High-Fidelity Prototypen-Galerie mit Download und Export"),
        ("Team", "Einladungen, Rollenbasierte Zugriffskontrolle (Owner/Admin/Editor/Viewer)"),
        ("KI-Assistenz", "OpenAI GPT-4o für Persona-, Journey- und Beschreibungs-Generierung")
    ]

    feature_y = y
    for name, desc in features:
        # Feature-Name
        name_box = slide.shapes.add_textbox(col2_x, feature_y, col_width, Inches(0.5))
        tf = name_box.text_frame
        p = tf.paragraphs[0]
        p.text = f"► {name}"
        p.font.size = Pt(26)
        p.font.bold = True
        p.font.color.rgb = PRIMARY_COLOR

        # Feature-Beschreibung
        desc_box = slide.shapes.add_textbox(col2_x + Inches(0.3), feature_y + Inches(0.5), col_width - Inches(0.3), Inches(1))
        tf = desc_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = desc
        p.font.size = Pt(20)
        p.font.color.rgb = SECONDARY_COLOR

        feature_y += Inches(1.7)

    # Besondere Merkmale
    y = add_section_header(slide, col2_x, start_y + Inches(13.5), col_width, "BESONDERE MERKMALE")
    add_content_box(slide, col2_x, start_y + Inches(14.4), col_width, Inches(4.5), [
        "✓ ISO 9241-210 konform",
        "✓ KI-Enhanced Learning",
        "✓ Integrierte Artefakte",
        "✓ Akademischer Fokus",
        "✓ Open-Source Ready",
        "✓ Echtzeit-Kollaboration"
    ], font_size=24)

    # === SPALTE 3: Technologie & Kontakt ===

    y = add_section_header(slide, col3_x, start_y, col_width, "TECHNOLOGIE")

    tech_content = [
        "FRONTEND:",
        "• Next.js 15 + React 19 + TypeScript 5",
        "• Tailwind CSS 4 + shadcn/ui",
        "• ReactFlow für Visualisierungen",
        "• TanStack Query + React Hook Form",
        "",
        "BACKEND:",
        "• Supabase (PostgreSQL)",
        "• Supabase Auth & Storage",
        "• OpenAI API (GPT-4o)",
        "",
        "DEPLOYMENT:",
        "• Docker Container",
        "• Vercel Hosting",
        "• GitHub Actions CI/CD"
    ]
    add_content_box(slide, col3_x, y, col_width, Inches(8), tech_content, font_size=22)

    # Architektur
    y = add_section_header(slide, col3_x, start_y + Inches(9), col_width, "ARCHITEKTUR")
    add_content_box(slide, col3_x, start_y + Inches(9.9), col_width, Inches(4), [
        "┌─────────────────────────────┐",
        "│    Next.js Frontend          │",
        "├─────────────────────────────┤",
        "│ Dashboard│Personas│Stories │",
        "├─────────────────────────────┤",
        "│  Supabase  │  OpenAI API    │",
        "└─────────────────────────────┘"
    ], font_size=18)

    # Kontakt / QR
    y = add_section_header(slide, col3_x, start_y + Inches(14.2), col_width, "KONTAKT & LINKS")
    add_content_box(slide, col3_x, start_y + Inches(15.1), col_width, Inches(3.8), [
        "GitHub: github.com/SaadAlkareem/hci-hub",
        "",
        "Docker: ghcr.io/saadalkareem/hci-hub",
        "",
        "[Team-Mitglieder hier einfügen]",
        "",
        "[QR-Code hier einfügen]"
    ], font_size=22)

    # === FOOTER ===
    footer_box = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(0), POSTER_HEIGHT - Inches(1.5),
        POSTER_WIDTH, Inches(1.5)
    )
    footer_box.fill.solid()
    footer_box.fill.fore_color.rgb = PRIMARY_COLOR
    footer_box.line.fill.background()

    # Tags
    tags = slide.shapes.add_textbox(Inches(1), POSTER_HEIGHT - Inches(1.2), POSTER_WIDTH - Inches(2), Inches(1))
    tf = tags.text_frame
    p = tf.paragraphs[0]
    p.text = "Human-Centered Design | ISO 9241-210 | UX Design | Next.js | React | Supabase | OpenAI | Personas | User Stories | Journey Maps"
    p.font.size = Pt(24)
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.CENTER

    # Speichern
    output_path = "C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/HCI_Hub_Poster.pptx"
    prs.save(output_path)
    print(f"Poster erstellt: {output_path}")
    return output_path

if __name__ == "__main__":
    create_poster()
