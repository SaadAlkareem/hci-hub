"""
HCI Hub Poster Graphics Generator
Erstellt SVG und PNG Grafiken für das Messeposter
"""

import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, Circle, FancyArrowPatch, Wedge
import numpy as np
import os

# Erstelle Output-Ordner
os.makedirs("C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics", exist_ok=True)

# Farben (konsistent mit Poster)
PRIMARY = '#0066CC'
SECONDARY = '#333333'
ACCENT = '#00994C'
LIGHT_BLUE = '#E6F2FF'
LIGHT_GREEN = '#E6F5EC'
LIGHT_ORANGE = '#FFF5E6'
LIGHT_PURPLE = '#F3E6FF'
WHITE = '#FFFFFF'
GRAY = '#F0F0F0'

# Schriftart
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['Arial', 'Helvetica', 'DejaVu Sans']


def create_iso_phases_diagram():
    """
    Grafik 1: ISO 9241-210 Phasen als Kreisdiagramm
    """
    fig, ax = plt.subplots(figsize=(12, 12), facecolor='white')
    ax.set_xlim(-1.5, 1.5)
    ax.set_ylim(-1.5, 1.5)
    ax.set_aspect('equal')
    ax.axis('off')

    # Phasen-Daten
    phases = [
        ("1. Nutzungskontext\nverstehen", LIGHT_BLUE, PRIMARY),
        ("2. Anforderungen\nspezifizieren", LIGHT_GREEN, ACCENT),
        ("3. Gestaltungslösungen\nentwickeln", LIGHT_ORANGE, '#CC6600'),
        ("4. Gegen Anforderungen\nevaluieren", LIGHT_PURPLE, '#6600CC')
    ]

    # Zentrum
    center_circle = Circle((0, 0), 0.35, facecolor=PRIMARY, edgecolor='white', linewidth=3)
    ax.add_patch(center_circle)
    ax.text(0, 0.05, 'ISO', fontsize=20, ha='center', va='center', color='white', fontweight='bold')
    ax.text(0, -0.12, '9241-210', fontsize=14, ha='center', va='center', color='white')

    # Phasen als Segmente
    angles = [45, 135, 225, 315]
    for i, (label, bg_color, border_color) in enumerate(phases):
        angle = angles[i]
        rad = np.radians(angle)

        # Position
        x = 0.85 * np.cos(rad)
        y = 0.85 * np.sin(rad)

        # Box
        box = FancyBboxPatch(
            (x - 0.38, y - 0.22), 0.76, 0.44,
            boxstyle="round,pad=0.05,rounding_size=0.1",
            facecolor=bg_color, edgecolor=border_color, linewidth=3
        )
        ax.add_patch(box)

        # Text
        ax.text(x, y, label, fontsize=11, ha='center', va='center',
                color=SECONDARY, fontweight='bold')

    # Pfeile zwischen Phasen (Kreislauf)
    arrow_style = "Simple,tail_width=0.5,head_width=4,head_length=6"
    for i in range(4):
        start_angle = angles[i]
        end_angle = angles[(i + 1) % 4]

        # Bogen-Pfeil
        mid_angle = (start_angle + end_angle) / 2
        if end_angle < start_angle:
            mid_angle = (start_angle + end_angle + 360) / 2

        start_rad = np.radians(start_angle - 25)
        end_rad = np.radians(end_angle + 25)

        x1, y1 = 0.55 * np.cos(start_rad), 0.55 * np.sin(start_rad)
        x2, y2 = 0.55 * np.cos(end_rad), 0.55 * np.sin(end_rad)

        arrow = FancyArrowPatch(
            (x1, y1), (x2, y2),
            connectionstyle=f"arc3,rad=0.3",
            arrowstyle=arrow_style,
            color=PRIMARY, alpha=0.6
        )
        ax.add_patch(arrow)

    # Titel
    ax.text(0, 1.35, 'Human-Centered Design Prozess', fontsize=18, ha='center',
            va='center', color=SECONDARY, fontweight='bold')

    plt.tight_layout()
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/iso_9241_210_phases.png',
                dpi=300, bbox_inches='tight', facecolor='white', transparent=False)
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/iso_9241_210_phases.svg',
                bbox_inches='tight', facecolor='white', transparent=False)
    plt.close()
    print("[OK] ISO 9241-210 Phasen-Diagramm erstellt")


def create_architecture_diagram():
    """
    Grafik 2: Architektur-Diagramm
    """
    fig, ax = plt.subplots(figsize=(14, 10), facecolor='white')
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 10)
    ax.axis('off')

    def add_box(x, y, w, h, label, sublabel=None, color=LIGHT_BLUE, border=PRIMARY):
        box = FancyBboxPatch(
            (x, y), w, h,
            boxstyle="round,pad=0.02,rounding_size=0.15",
            facecolor=color, edgecolor=border, linewidth=2
        )
        ax.add_patch(box)
        if sublabel:
            ax.text(x + w/2, y + h/2 + 0.2, label, fontsize=12, ha='center', va='center',
                    color=SECONDARY, fontweight='bold')
            ax.text(x + w/2, y + h/2 - 0.2, sublabel, fontsize=9, ha='center', va='center',
                    color=SECONDARY)
        else:
            ax.text(x + w/2, y + h/2, label, fontsize=12, ha='center', va='center',
                    color=SECONDARY, fontweight='bold')

    # Titel
    ax.text(7, 9.5, 'HCI Hub - Systemarchitektur', fontsize=20, ha='center',
            va='center', color=PRIMARY, fontweight='bold')

    # Frontend Layer
    add_box(0.5, 7, 13, 1.8, '', color=LIGHT_BLUE, border=PRIMARY)
    ax.text(7, 8.5, 'FRONTEND', fontsize=14, ha='center', va='center',
            color=PRIMARY, fontweight='bold')

    # Frontend Komponenten
    components = ['Dashboard', 'Personas', 'User Stories', 'Journey Maps', 'Wireframes', 'Mockups']
    for i, comp in enumerate(components):
        add_box(0.8 + i*2.1, 7.2, 1.9, 0.7, comp, color=WHITE, border=PRIMARY)

    # API Layer
    add_box(0.5, 5, 13, 1.5, '', color=LIGHT_GREEN, border=ACCENT)
    ax.text(7, 6.2, 'API ROUTES (Next.js)', fontsize=14, ha='center', va='center',
            color=ACCENT, fontweight='bold')

    api_routes = ['/api/projects', '/api/personas', '/api/stories', '/api/journeys', '/api/ai/*']
    for i, route in enumerate(api_routes):
        add_box(1 + i*2.5, 5.2, 2.3, 0.6, route, color=WHITE, border=ACCENT)

    # Backend Services
    # Supabase
    add_box(0.5, 2, 4, 2.5, '', color=LIGHT_ORANGE, border='#CC6600')
    ax.text(2.5, 4.2, 'SUPABASE', fontsize=12, ha='center', va='center',
            color='#CC6600', fontweight='bold')
    add_box(0.8, 2.2, 1.5, 0.7, 'Auth', color=WHITE, border='#CC6600')
    add_box(2.5, 2.2, 1.7, 0.7, 'Storage', color=WHITE, border='#CC6600')
    add_box(0.8, 3.1, 3.4, 0.7, 'PostgreSQL DB', color=WHITE, border='#CC6600')

    # OpenAI
    add_box(5, 2, 4, 2.5, '', color=LIGHT_PURPLE, border='#6600CC')
    ax.text(7, 4.2, 'OPENAI API', fontsize=12, ha='center', va='center',
            color='#6600CC', fontweight='bold')
    add_box(5.3, 2.2, 3.4, 0.7, 'GPT-4o', color=WHITE, border='#6600CC')
    add_box(5.3, 3.1, 3.4, 0.7, 'AI Generation', color=WHITE, border='#6600CC')

    # Deployment
    add_box(9.5, 2, 4, 2.5, '', color=GRAY, border=SECONDARY)
    ax.text(11.5, 4.2, 'DEPLOYMENT', fontsize=12, ha='center', va='center',
            color=SECONDARY, fontweight='bold')
    add_box(9.8, 3.1, 1.7, 0.7, 'Vercel', color=WHITE, border=SECONDARY)
    add_box(11.7, 3.1, 1.5, 0.7, 'Docker', color=WHITE, border=SECONDARY)
    add_box(9.8, 2.2, 3.4, 0.7, 'GitHub Actions', color=WHITE, border=SECONDARY)

    # Pfeile
    arrow_props = dict(arrowstyle='->', color=PRIMARY, lw=2)
    ax.annotate('', xy=(7, 6.5), xytext=(7, 7), arrowprops=arrow_props)
    ax.annotate('', xy=(2.5, 4.5), xytext=(4, 5), arrowprops=arrow_props)
    ax.annotate('', xy=(7, 4.5), xytext=(7, 5), arrowprops=arrow_props)
    ax.annotate('', xy=(11.5, 4.5), xytext=(10, 5), arrowprops=arrow_props)

    plt.tight_layout()
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/architecture_diagram.png',
                dpi=300, bbox_inches='tight', facecolor='white')
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/architecture_diagram.svg',
                bbox_inches='tight', facecolor='white')
    plt.close()
    print("[OK] Architektur-Diagramm erstellt")


def create_features_overview():
    """
    Grafik 3: Feature-Übersicht mit Icons
    """
    fig, ax = plt.subplots(figsize=(16, 8), facecolor='white')
    ax.set_xlim(0, 16)
    ax.set_ylim(0, 8)
    ax.axis('off')

    # Titel
    ax.text(8, 7.5, 'HCI Hub - Hauptfunktionen', fontsize=22, ha='center',
            va='center', color=PRIMARY, fontweight='bold')

    features = [
        ('Personas', 'KI-gestuetzte\nPersona-Erstellung', 'P', LIGHT_BLUE, PRIMARY),
        ('User Stories', 'Strukturierte\nAnforderungen', 'US', LIGHT_GREEN, ACCENT),
        ('Journey Maps', 'Visuelle\nUser Journeys', 'JM', LIGHT_ORANGE, '#CC6600'),
        ('Wireframes', 'Low-Fidelity\nDesigns', 'WF', LIGHT_PURPLE, '#6600CC'),
        ('Mockups', 'High-Fidelity\nPrototypen', 'MU', '#FFE6E6', '#CC0000'),
        ('Team', 'Kollaboration\n& Rollen', 'T', '#E6FFFF', '#006666'),
    ]

    # 2 Reihen à 3 Features
    positions = [
        (1.5, 4.5), (5.5, 4.5), (9.5, 4.5),
        (1.5, 1), (5.5, 1), (9.5, 1)
    ]

    for i, (name, desc, icon, bg_color, border_color) in enumerate(features):
        x, y = positions[i]

        # Hauptbox
        box = FancyBboxPatch(
            (x, y), 3.5, 2.5,
            boxstyle="round,pad=0.02,rounding_size=0.2",
            facecolor=bg_color, edgecolor=border_color, linewidth=3
        )
        ax.add_patch(box)

        # Icon (als Kreis mit Buchstabe)
        icon_circle = Circle((x + 0.6, y + 1.7), 0.4, facecolor=border_color, edgecolor='white', linewidth=2)
        ax.add_patch(icon_circle)
        ax.text(x + 0.6, y + 1.7, icon, fontsize=18, ha='center', va='center', color='white', fontweight='bold')

        # Name
        ax.text(x + 2.2, y + 1.9, name, fontsize=14, ha='left', va='center',
                color=SECONDARY, fontweight='bold')

        # Beschreibung
        ax.text(x + 1.75, y + 0.7, desc, fontsize=10, ha='center', va='center',
                color=SECONDARY)

    # KI-Badge
    ki_box = FancyBboxPatch(
        (13, 5), 2.5, 1.5,
        boxstyle="round,pad=0.02,rounding_size=0.15",
        facecolor='#FFD700', edgecolor='#B8860B', linewidth=2
    )
    ax.add_patch(ki_box)
    ax.text(14.25, 5.9, 'AI', fontsize=28, ha='center', va='center', color='#B8860B', fontweight='bold')
    ax.text(14.25, 5.3, 'KI-Powered', fontsize=10, ha='center', va='center',
            color=SECONDARY, fontweight='bold')

    plt.tight_layout()
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/features_overview.png',
                dpi=300, bbox_inches='tight', facecolor='white')
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/features_overview.svg',
                bbox_inches='tight', facecolor='white')
    plt.close()
    print("[OK] Feature-Uebersicht erstellt")


def create_workflow_diagram():
    """
    Grafik 4: Workflow-Diagramm (Artefakt-Flow)
    """
    fig, ax = plt.subplots(figsize=(16, 6), facecolor='white')
    ax.set_xlim(0, 16)
    ax.set_ylim(0, 6)
    ax.axis('off')

    # Titel
    ax.text(8, 5.5, 'Artefakt-Workflow in HCI Hub', fontsize=20, ha='center',
            va='center', color=PRIMARY, fontweight='bold')

    steps = [
        ('Personas', 'Nutzer\ndefinieren', LIGHT_BLUE, PRIMARY),
        ('User Stories', 'Anforderungen\nerfassen', LIGHT_GREEN, ACCENT),
        ('Journey Maps', 'Erlebnisse\nvisualisieren', LIGHT_ORANGE, '#CC6600'),
        ('Wireframes', 'Struktur\nentwerfen', LIGHT_PURPLE, '#6600CC'),
        ('Mockups', 'Design\nfinalisieren', '#FFE6E6', '#CC0000'),
    ]

    # Horizontaler Flow
    for i, (name, desc, bg_color, border_color) in enumerate(steps):
        x = 1 + i * 3
        y = 2.5

        # Box
        box = FancyBboxPatch(
            (x, y), 2.5, 2,
            boxstyle="round,pad=0.02,rounding_size=0.15",
            facecolor=bg_color, edgecolor=border_color, linewidth=3
        )
        ax.add_patch(box)

        # Nummer
        circle = Circle((x + 0.4, y + 1.6), 0.25, facecolor=border_color, edgecolor='white', linewidth=2)
        ax.add_patch(circle)
        ax.text(x + 0.4, y + 1.6, str(i + 1), fontsize=12, ha='center', va='center',
                color='white', fontweight='bold')

        # Name
        ax.text(x + 1.5, y + 1.5, name, fontsize=12, ha='center', va='center',
                color=SECONDARY, fontweight='bold')

        # Beschreibung
        ax.text(x + 1.25, y + 0.6, desc, fontsize=9, ha='center', va='center',
                color=SECONDARY)

        # Pfeil zum nächsten
        if i < len(steps) - 1:
            ax.annotate('', xy=(x + 2.8, y + 1), xytext=(x + 2.5, y + 1),
                       arrowprops=dict(arrowstyle='->', color=PRIMARY, lw=3))

    # Feedback-Schleife
    ax.annotate('', xy=(1.5, 2.3), xytext=(14, 2.3),
               arrowprops=dict(arrowstyle='->', color=ACCENT, lw=2,
                              connectionstyle='arc3,rad=-0.3', linestyle='--'))
    ax.text(8, 1.3, 'Iterativer Prozess - Feedback-Schleife', fontsize=11, ha='center',
            va='center', color=ACCENT, style='italic')

    plt.tight_layout()
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/workflow_diagram.png',
                dpi=300, bbox_inches='tight', facecolor='white')
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/workflow_diagram.svg',
                bbox_inches='tight', facecolor='white')
    plt.close()
    print("[OK] Workflow-Diagramm erstellt")


def create_tech_stack_graphic():
    """
    Grafik 5: Technology Stack
    """
    fig, ax = plt.subplots(figsize=(10, 12), facecolor='white')
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 12)
    ax.axis('off')

    # Titel
    ax.text(5, 11.5, 'Technology Stack', fontsize=22, ha='center',
            va='center', color=PRIMARY, fontweight='bold')

    layers = [
        ('FRONTEND', [
            ('Next.js 15', 'React Framework'),
            ('React 19', 'UI Library'),
            ('TypeScript 5', 'Type Safety'),
            ('Tailwind CSS 4', 'Styling'),
            ('shadcn/ui', 'Components'),
        ], LIGHT_BLUE, PRIMARY, 8),
        ('STATE & DATA', [
            ('TanStack Query', 'Server State'),
            ('React Hook Form', 'Forms'),
            ('Zod', 'Validation'),
        ], LIGHT_GREEN, ACCENT, 5.2),
        ('BACKEND', [
            ('Supabase', 'Database & Auth'),
            ('OpenAI API', 'AI Integration'),
        ], LIGHT_ORANGE, '#CC6600', 2.8),
        ('DEPLOYMENT', [
            ('Docker', 'Container'),
            ('Vercel', 'Hosting'),
        ], LIGHT_PURPLE, '#6600CC', 0.5),
    ]

    for layer_name, techs, bg_color, border_color, y_start in layers:
        height = len(techs) * 0.6 + 0.8

        # Layer Box
        box = FancyBboxPatch(
            (0.5, y_start), 9, height,
            boxstyle="round,pad=0.02,rounding_size=0.15",
            facecolor=bg_color, edgecolor=border_color, linewidth=2
        )
        ax.add_patch(box)

        # Layer Name
        ax.text(5, y_start + height - 0.4, layer_name, fontsize=14, ha='center',
                va='center', color=border_color, fontweight='bold')

        # Technologies
        for i, (tech, desc) in enumerate(techs):
            y = y_start + height - 1 - i * 0.6
            ax.text(2, y, f"• {tech}", fontsize=11, ha='left', va='center',
                    color=SECONDARY, fontweight='bold')
            ax.text(5.5, y, desc, fontsize=10, ha='left', va='center',
                    color=SECONDARY)

    plt.tight_layout()
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/tech_stack.png',
                dpi=300, bbox_inches='tight', facecolor='white')
    plt.savefig('C:/Users/Saturn/Desktop/Studium/Master/ws_25_26/project/hci-hub/presentation/graphics/tech_stack.svg',
                bbox_inches='tight', facecolor='white')
    plt.close()
    print("[OK] Tech-Stack-Grafik erstellt")


if __name__ == "__main__":
    print("\nHCI Hub Poster Graphics Generator\n")
    print("=" * 40)

    create_iso_phases_diagram()
    create_architecture_diagram()
    create_features_overview()
    create_workflow_diagram()
    create_tech_stack_graphic()

    print("=" * 40)
    print("\nAlle Grafiken wurden erstellt!")
    print("\nDateien befinden sich in:")
    print("presentation/graphics/")
    print("\nErstellte Dateien:")
    print("  - iso_9241_210_phases.png/svg")
    print("  - architecture_diagram.png/svg")
    print("  - features_overview.png/svg")
    print("  - workflow_diagram.png/svg")
    print("  - tech_stack.png/svg")
