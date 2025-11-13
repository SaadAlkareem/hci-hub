/**
 * PDF Generation Utility for User Journey Maps
 * Uses html2canvas and jsPDF to convert journey map visualizations to PDF
 */

import type { UserJourneyMap } from '@/lib/types/database'

export interface PDFGenerationOptions {
  filename?: string
  quality?: number
  scale?: number
}

/**
 * Generate PDF from a journey map HTML element
 * @param element - The HTML element to convert to PDF
 * @param journeyMap - The journey map data (for metadata)
 * @param options - PDF generation options
 */
export async function generateJourneyMapPDF(
  element: HTMLElement,
  journeyMap: UserJourneyMap,
  options: PDFGenerationOptions = {}
): Promise<Blob> {
  const {
    quality = 0.95,
    scale = 2,
  } = options

  // Ensure we're in the browser
  if (typeof window === 'undefined') {
    throw new Error('PDF generation can only run in the browser')
  }

  try {
    console.log('Starting PDF generation...')
    console.log('Loading libraries...')

    // Dynamic imports for client-side only libraries
    let html2canvas: any
    let jsPDF: any

    try {
      const html2canvasModule = await import('html2canvas')
      html2canvas = html2canvasModule.default || html2canvasModule
      console.log('html2canvas loaded:', typeof html2canvas)
    } catch (importError) {
      console.error('Failed to import html2canvas:', importError)
      throw new Error(`Failed to load html2canvas: ${importError instanceof Error ? importError.message : 'Unknown error'}`)
    }

    try {
      const jsPDFModule = await import('jspdf')
      jsPDF = jsPDFModule.default || jsPDFModule.jsPDF || jsPDFModule
      console.log('jsPDF loaded:', typeof jsPDF)
    } catch (importError) {
      console.error('Failed to import jsPDF:', importError)
      throw new Error(`Failed to load jsPDF: ${importError instanceof Error ? importError.message : 'Unknown error'}`)
    }

    console.log('Libraries loaded, capturing element...')

    // Capture the element as canvas
    const canvas = await html2canvas(element, {
      scale,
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
    const imgData = canvas.toDataURL('image/jpeg', quality)
    pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight)

    // Add metadata
    pdf.setProperties({
      title: `User Journey Map - ${journeyMap.title}`,
      subject: journeyMap.description || 'User Journey Map',
      author: 'HCI Hub',
      creator: 'HCI Hub Journey Map Tool',
    })

    console.log('PDF created successfully')

    // Return as Blob
    return pdf.output('blob')
  } catch (error) {
    console.error('Error generating PDF:', error)
    if (error instanceof Error) {
      throw new Error(`Failed to generate PDF: ${error.message}`)
    }
    throw new Error('Failed to generate PDF')
  }
}

/**
 * Download PDF directly
 * @param element - The HTML element to convert to PDF
 * @param journeyMap - The journey map data
 * @param options - PDF generation options
 */
export async function downloadJourneyMapPDF(
  element: HTMLElement,
  journeyMap: UserJourneyMap,
  options: PDFGenerationOptions = {}
): Promise<void> {
  const { filename = `journey-map-${journeyMap.title.toLowerCase().replace(/\s+/g, '-')}.pdf` } = options

  try {
    const blob = await generateJourneyMapPDF(element, journeyMap, options)

    // Create download link
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()

    // Cleanup
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Error downloading PDF:', error)
    throw error
  }
}

/**
 * Open PDF in new tab for preview
 * @param element - The HTML element to convert to PDF
 * @param journeyMap - The journey map data
 * @param options - PDF generation options
 */
export async function previewJourneyMapPDF(
  element: HTMLElement,
  journeyMap: UserJourneyMap,
  options: PDFGenerationOptions = {}
): Promise<void> {
  try {
    const blob = await generateJourneyMapPDF(element, journeyMap, options)

    // Open in new tab
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')

    // Cleanup after a delay
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  } catch (error) {
    console.error('Error previewing PDF:', error)
    throw error
  }
}
