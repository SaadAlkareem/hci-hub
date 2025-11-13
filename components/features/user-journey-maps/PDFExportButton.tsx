'use client'

import { useCallback, useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { FileDown } from 'lucide-react'
import { UserJourneyMap } from '@/lib/types/database'
import { UserJourneyMapVisualExport } from './UserJourneyMapVisualExport'
import { UserJourneyMapDetailedExport } from './UserJourneyMapDetailedExport'
import { useToast } from '@/hooks/use-toast'

interface PDFExportButtonProps {
  journeyMap: UserJourneyMap
  viewMode: 'visual' | 'detailed'
  variant?: 'outline' | 'default' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function PDFExportButton({ journeyMap, viewMode, variant = 'outline', size = 'sm' }: PDFExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [showExportContainer, setShowExportContainer] = useState(false)
  const exportRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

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

      // A4 landscape dimensions in mm
      const pdfWidth = 297
      const pdfHeight = 210

      // Create PDF in landscape orientation
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      })

      // Calculate image dimensions to fit A4 landscape exactly
      const imgWidth = pdfWidth
      const imgHeight = (canvas.height * pdfWidth) / canvas.width

      // If image height exceeds page height, scale down
      const finalWidth = imgHeight > pdfHeight ? (canvas.width * pdfHeight) / canvas.height : imgWidth
      const finalHeight = imgHeight > pdfHeight ? pdfHeight : imgHeight

      // Add image to PDF (centered)
      const xOffset = (pdfWidth - finalWidth) / 2
      const yOffset = (pdfHeight - finalHeight) / 2

      const imgData = canvas.toDataURL('image/jpeg', 0.95)
      pdf.addImage(imgData, 'JPEG', xOffset, yOffset, finalWidth, finalHeight)

      // Add metadata
      pdf.setProperties({
        title: `User Journey Map - ${journeyMap.title}`,
        subject: journeyMap.description || 'User Journey Map',
        author: 'HCI Hub',
        creator: 'HCI Hub',
      })

      // Save the PDF with view mode indicator
      const viewSuffix = viewMode === 'visual' ? 'visual' : 'detailed'
      const fileName = `${journeyMap.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${viewSuffix}_journey_map.pdf`
      pdf.save(fileName)

      toast({
        title: 'Success',
        description: 'PDF exported successfully',
      })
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
  }, [isExporting, journeyMap, viewMode, toast])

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
      {showExportContainer && viewMode === 'visual' && <UserJourneyMapVisualExport ref={exportRef} journeyMap={journeyMap} />}
      {showExportContainer && viewMode === 'detailed' && <UserJourneyMapDetailedExport ref={exportRef} journeyMap={journeyMap} />}
    </>
  )
}
