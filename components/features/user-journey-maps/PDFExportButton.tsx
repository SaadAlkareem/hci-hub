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

      // Dynamic import only when button is clicked
      const { previewJourneyMapPDF } = await import('@/lib/utils/pdf-generator')

      await previewJourneyMapPDF(elementRef.current, journeyMap)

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
