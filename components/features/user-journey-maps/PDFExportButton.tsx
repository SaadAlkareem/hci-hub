'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { FileDown } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import type { UserJourneyMap } from '@/lib/types/database'

interface PDFExportButtonProps {
  journeyMap: UserJourneyMap
  elementRef: React.RefObject<HTMLDivElement>
  variant?: 'outline' | 'default' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function PDFExportButton({ journeyMap, elementRef, variant = 'outline', size = 'sm' }: PDFExportButtonProps) {
  const { toast } = useToast()
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = useCallback(async () => {
    if (!elementRef.current) {
      toast({
        title: 'Error',
        description: 'Could not capture journey map. Please try again.',
        variant: 'destructive',
      })
      return
    }

    setIsExporting(true)

    try {
      console.log('Starting PDF export...')
      console.log('Loading PDF libraries...')

      // Load libraries dynamically
      const html2canvasModule = await import('html2canvas')
      const jsPDFModule = await import('jspdf')

      const html2canvas = html2canvasModule.default
      const jsPDF = jsPDFModule.jsPDF

      console.log('Libraries loaded, capturing element...')

      // Capture the element as canvas
      const canvas = await html2canvas(elementRef.current, {
        scale: 2,
        useCORS: true,
        logging: true,
        backgroundColor: '#ffffff',
        allowTaint: true,
        foreignObjectRendering: false,
      })

      console.log('Canvas captured:', canvas.width, 'x', canvas.height)

      // Calculate PDF dimensions (A4 landscape)
      const imgWidth = 297 // A4 width in mm (landscape)
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      console.log('Creating PDF with dimensions:', imgWidth, 'x', imgHeight)

      // Create PDF
      const pdf = new jsPDF({
        orientation: imgHeight > imgWidth ? 'portrait' : 'landscape',
        unit: 'mm',
        format: 'a4',
      })

      // Add image to PDF
      const imgData = canvas.toDataURL('image/jpeg', 0.95)
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight)

      // Add metadata
      pdf.setProperties({
        title: `User Journey Map - ${journeyMap.title}`,
        subject: journeyMap.description || 'User Journey Map',
        author: 'HCI Hub',
        creator: 'HCI Hub Journey Map Tool',
      })

      console.log('PDF created successfully')

      // Open in new tab
      const blob = pdf.output('blob')
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank')

      // Cleanup after a delay
      setTimeout(() => URL.revokeObjectURL(url), 10000)

      toast({
        title: 'Success',
        description: 'PDF opened in new tab',
      })
    } catch (error) {
      console.error('PDF export error:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate PDF',
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }, [journeyMap, elementRef, toast])

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleExport}
      disabled={isExporting}
    >
      <FileDown className="h-4 w-4 mr-2" />
      {isExporting ? 'Exporting...' : 'Export PDF'}
    </Button>
  )
}
