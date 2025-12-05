'use client'

import { useCallback, useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { FileDown } from 'lucide-react'
import { UserJourneyMap, Persona, UserStory } from '@/lib/types/database'
import { UserJourneyMapVisualExport } from './UserJourneyMapVisualExport'
import { useToast } from '@/hooks/use-toast'

interface PDFExportButtonProps {
  journeyMap: UserJourneyMap
  projectId: string
  variant?: 'outline' | 'default' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function PDFExportButton({ journeyMap, projectId, variant = 'outline', size = 'sm' }: PDFExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [showExportContainer, setShowExportContainer] = useState(false)
  const [persona, setPersona] = useState<Persona | null>(null)
  const [userStories, setUserStories] = useState<UserStory[]>([])
  const exportRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Fetch persona and user stories when export container is shown
  useEffect(() => {
    if (!showExportContainer) return

    const fetchData = async () => {
      try {
        console.log('[PDFExport] Fetching data for persona:', journeyMap.persona_id)

        // Fetch persona
        const personaRes = await fetch(`/api/projects/${projectId}/personas/${journeyMap.persona_id}`)
        if (personaRes.ok) {
          const personaData = await personaRes.json()
          console.log('[PDFExport] Persona loaded:', personaData.data?.name)
          setPersona(personaData.data)
        } else {
          console.error('[PDFExport] Failed to fetch persona:', personaRes.status)
        }

        // Fetch the journey map with timeline
        const mapRes = await fetch(`/api/projects/${projectId}/user-journey-maps/${journeyMap.id}`)
        if (mapRes.ok) {
          const mapData = await mapRes.json()
          const timeline = mapData.data?.timeline || []
          console.log('[PDFExport] Timeline entries:', timeline.length)

          // Fetch user stories based on timeline
          if (timeline.length > 0) {
            const storyPromises = timeline.map((entry: { user_story_id: string }) =>
              fetch(`/api/projects/${projectId}/user-stories/${entry.user_story_id}`)
                .then(res => res.json())
                .then(data => data.data)
            )

            const stories = await Promise.all(storyPromises)
            const validStories = stories.filter(Boolean)
            console.log('[PDFExport] User stories loaded:', validStories.length)
            setUserStories(validStories)
          }
        } else {
          console.error('[PDFExport] Failed to fetch journey map:', mapRes.status)
        }
      } catch (error) {
        console.error('[PDFExport] Error fetching export data:', error)
      }
    }

    fetchData()
  }, [showExportContainer, projectId, journeyMap.persona_id, journeyMap.id])

  const handleExport = useCallback(async () => {
    if (isExporting) return

    setIsExporting(true)
    setShowExportContainer(true)

    try {
      // Wait for the export container to render
      await new Promise(resolve => setTimeout(resolve, 100))

      if (!exportRef.current) {
        throw new Error('Export container not found')
      }

      // Dynamically import libraries
      const [html2canvasModule, jsPDFModule] = await Promise.all([
        import('html2canvas'),
        import('jspdf')
      ])

      const html2canvas = html2canvasModule.default
      const { jsPDF } = jsPDFModule

      // Capture the export container as canvas
      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: false,
      })

      // A4 dimensions in mm (landscape for visual)
      const pdfWidth = 297
      const pdfHeight = 210

      // Create PDF
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      })

      // Calculate image dimensions to fit width
      const imgWidth = pdfWidth
      const imgHeight = (canvas.height * pdfWidth) / canvas.width

      const imgData = canvas.toDataURL('image/jpeg', 0.95)

      // If content fits in one page, center it
      if (imgHeight <= pdfHeight) {
        const yOffset = (pdfHeight - imgHeight) / 2
        pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidth, imgHeight)
      } else {
        // Visual view: fit to single page by scaling down
        const scaledWidth = (canvas.width * pdfHeight) / canvas.height
        const scaledHeight = pdfHeight
        const xOffset = (pdfWidth - scaledWidth) / 2
        pdf.addImage(imgData, 'JPEG', xOffset, 0, scaledWidth, scaledHeight)
      }

      // Add metadata
      pdf.setProperties({
        title: `User Journey Map - ${journeyMap.title}`,
        subject: journeyMap.description || 'User Journey Map',
        author: 'HCI Hub',
        creator: 'HCI Hub',
      })

      // Open PDF in new tab for preview instead of auto-downloading
      const pdfBlob = pdf.output('blob')
      const pdfUrl = URL.createObjectURL(pdfBlob)

      // Open in new tab
      const newWindow = window.open(pdfUrl, '_blank')

      if (newWindow) {
        // Clean up the URL after a delay to free memory
        setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000) // 1 minute

        toast({
          title: 'Success',
          description: 'PDF preview opened in new tab',
        })
      } else {
        // If popup blocked, offer download as fallback
        const fileName = `${journeyMap.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_journey_map.pdf`
        pdf.save(fileName)

        toast({
          title: 'Success',
          description: 'PDF downloaded (popup blocked)',
        })
      }
    } catch (error) {
      console.error('PDF export error:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to export PDF',
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
      setShowExportContainer(false)
    }
  }, [isExporting, journeyMap, toast])

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={handleExport}
        disabled={isExporting}
      >
        <FileDown className="h-4 w-4 mr-2" />
        {isExporting ? 'Exporting...' : 'Export PDF'}
      </Button>

      {/* Hidden export container */}
      {showExportContainer && (
        <UserJourneyMapVisualExport
          ref={exportRef}
          journeyMap={journeyMap}
          persona={persona}
          userStories={userStories}
        />
      )}
    </>
  )
}
