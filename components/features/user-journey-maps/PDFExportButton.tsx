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
      // Dynamic import for client-side only libraries
      const [html2canvasModule, jsPDFModule] = await Promise.all([
        import('html2canvas'),
        import('jspdf')
      ])

      const html2canvas = html2canvasModule.default
      const jsPDF = jsPDFModule.jsPDF

      // Capture the element as canvas
      const canvas = await html2canvas(elementRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: true,
        onclone: (clonedDoc) => {
          // Fix unsupported lab() colors by completely replacing all styles with computed RGB values
          const clonedElement = clonedDoc.querySelector('[data-journey-map-visual]')
          if (clonedElement && elementRef.current) {
            // Get all elements including SVG elements
            const originalElements = Array.from(elementRef.current.querySelectorAll('*'))
            const clonedElements = Array.from(clonedElement.querySelectorAll('*'))

            // Also process the root element
            originalElements.unshift(elementRef.current)
            clonedElements.unshift(clonedElement as Element)

            // Copy all computed styles to avoid any lab() color parsing
            originalElements.forEach((origEl, index) => {
              if (index < clonedElements.length) {
                const clonedEl = clonedElements[index] as HTMLElement | SVGElement
                const computedStyle = window.getComputedStyle(origEl)

                // For all elements, copy essential color-related properties
                const colorProps = [
                  'color', 'backgroundColor', 'borderColor', 'borderTopColor',
                  'borderRightColor', 'borderBottomColor', 'borderLeftColor',
                  'outlineColor', 'textDecorationColor', 'fill', 'stroke'
                ]

                colorProps.forEach(prop => {
                  const value = computedStyle.getPropertyValue(prop)
                  if (value && value !== 'rgba(0, 0, 0, 0)' && value !== 'none' && value !== 'transparent') {
                    clonedEl.style.setProperty(prop, value, 'important')
                  }
                })
              }
            })

            // Remove all <style> tags from cloned document to prevent lab() parsing
            const styleTags = clonedDoc.querySelectorAll('style')
            styleTags.forEach(tag => tag.remove())

            // Remove all <link> tags to external stylesheets
            const linkTags = clonedDoc.querySelectorAll('link[rel="stylesheet"]')
            linkTags.forEach(tag => tag.remove())
          }
        },
      })

      // Calculate PDF dimensions (A4 landscape)
      const imgWidth = 297 // A4 width in mm (landscape)
      const imgHeight = (canvas.height * imgWidth) / canvas.width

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
