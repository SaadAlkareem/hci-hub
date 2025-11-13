'use client'

import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { FileDown } from 'lucide-react'

interface PDFExportButtonProps {
  variant?: 'outline' | 'default' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function PDFExportButton({ variant = 'outline', size = 'sm' }: PDFExportButtonProps) {
  const handleExport = useCallback(() => {
    // Trigger browser print dialog
    window.print()
  }, [])

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleExport}
    >
      <FileDown className="h-4 w-4 mr-2" />
      Export PDF
    </Button>
  )
}
