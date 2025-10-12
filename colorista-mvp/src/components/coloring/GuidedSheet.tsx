'use client'

import React, { useRef, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Download, Printer } from 'lucide-react'
import type { ColorRegion } from '@/lib/algorithms/regionDetection'
import type { Label } from '@/lib/utils/labelPlacement'

interface GuidedSheetProps {
  originalImage: HTMLImageElement | HTMLCanvasElement
  lineArt: HTMLCanvasElement
  regions: ColorRegion[]
  labels: Label[]
  pencilMatches: Array<{
    region: ColorRegion
    pencilName: string
    pencilNumber: string
    color: string
  }>
  title?: string
}

const PRINT_DPI = 300
const PRINT_WIDTH_INCHES = 8.5
const PRINT_HEIGHT_INCHES = 11
const MARGIN_INCHES = 0.5

export function GuidedSheet({
  originalImage,
  lineArt,
  regions,
  labels,
  pencilMatches,
  title = 'Coloring Guide'
}: GuidedSheetProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const generatePrintableSheet = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas to print dimensions (300 DPI)
    const printWidth = PRINT_WIDTH_INCHES * PRINT_DPI
    const printHeight = PRINT_HEIGHT_INCHES * PRINT_DPI
    const margin = MARGIN_INCHES * PRINT_DPI

    canvas.width = printWidth
    canvas.height = printHeight

    // Clear canvas with white background
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, printWidth, printHeight)

    // Available space for content
    const contentWidth = printWidth - (margin * 2)
    const contentHeight = printHeight - (margin * 2)

    // Calculate image dimensions to fit in upper portion (60% of height)
    const imageAreaHeight = contentHeight * 0.6
    const imageAspectRatio = lineArt.width / lineArt.height
    
    let imageWidth = contentWidth
    let imageHeight = imageWidth / imageAspectRatio

    if (imageHeight > imageAreaHeight) {
      imageHeight = imageAreaHeight
      imageWidth = imageHeight * imageAspectRatio
    }

    // Center the image horizontally
    const imageX = margin + (contentWidth - imageWidth) / 2
    const imageY = margin

    // Draw line art
    ctx.drawImage(lineArt, imageX, imageY, imageWidth, imageHeight)

    // Draw labels on the image
    const scaleX = imageWidth / lineArt.width
    const scaleY = imageHeight / lineArt.height

    ctx.font = `${Math.max(12, 16 * Math.min(scaleX, scaleY))}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    labels.forEach(label => {
      const x = imageX + label.x * scaleX
      const y = imageY + label.y * scaleY

      // Draw label background
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 1

      const textMetrics = ctx.measureText(label.text)
      const padding = 8
      const labelWidth = textMetrics.width + padding * 2
      const labelHeight = 24

      ctx.fillRect(
        x - labelWidth / 2,
        y - labelHeight / 2,
        labelWidth,
        labelHeight
      )
      ctx.strokeRect(
        x - labelWidth / 2,
        y - labelHeight / 2,
        labelWidth,
        labelHeight
      )

      // Draw label text
      ctx.fillStyle = '#000'
      ctx.fillText(label.text, x, y)

      // Draw leader line if it exists
      if (label.leaderLine) {
        ctx.beginPath()
        ctx.moveTo(
          imageX + label.leaderLine.start.x * scaleX,
          imageY + label.leaderLine.start.y * scaleY
        )
        ctx.lineTo(
          imageX + label.leaderLine.end.x * scaleX,
          imageY + label.leaderLine.end.y * scaleY
        )
        ctx.stroke()
      }
    })

    // Draw title
    const titleY = imageY + imageHeight + 40
    ctx.font = 'bold 36px Arial'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#000'
    ctx.fillText(title, printWidth / 2, titleY)

    // Draw color reference table
    const tableY = titleY + 60
    const tableWidth = contentWidth * 0.8
    const tableX = margin + (contentWidth - tableWidth) / 2

    // Group pencils by color family for better organization
    const colorFamilies = new Map<string, typeof pencilMatches>()
    pencilMatches.forEach(match => {
      const family = match.pencilName.split(' ')[0] // First word as family
      if (!colorFamilies.has(family)) {
        colorFamilies.set(family, [])
      }
      colorFamilies.get(family)!.push(match)
    })

    // Draw table header
    ctx.font = 'bold 20px Arial'
    ctx.textAlign = 'left'
    ctx.fillText('Color Reference', tableX, tableY)

    let currentY = tableY + 40
    const rowHeight = 30
    const colWidths = [40, 150, 120, tableWidth - 310] // Color, Number, Name, Notes

    // Table headers
    ctx.font = 'bold 14px Arial'
    ctx.fillStyle = '#666'
    const headers = ['Color', 'Number', 'Pencil Name', 'Notes']
    let currentX = tableX

    headers.forEach((header, i) => {
      ctx.fillText(header, currentX + 5, currentY)
      currentX += colWidths[i]
    })

    currentY += rowHeight

    // Draw table rows
    ctx.font = '12px Arial'
    ctx.lineWidth = 0.5

    colorFamilies.forEach((matches, family) => {
      matches.forEach((match, index) => {
        currentX = tableX

        // Draw row background (alternating)
        if (index % 2 === 0) {
          ctx.fillStyle = '#f9f9f9'
          ctx.fillRect(tableX, currentY - rowHeight/2, tableWidth, rowHeight)
        }

        // Draw color swatch
        ctx.fillStyle = match.color
        ctx.fillRect(currentX + 5, currentY - 10, 20, 20)
        ctx.strokeStyle = '#000'
        ctx.strokeRect(currentX + 5, currentY - 10, 20, 20)
        currentX += colWidths[0]

        // Draw pencil number
        ctx.fillStyle = '#000'
        ctx.textAlign = 'left'
        ctx.fillText(match.pencilNumber, currentX + 5, currentY)
        currentX += colWidths[1]

        // Draw pencil name
        ctx.fillText(match.pencilName, currentX + 5, currentY)
        currentX += colWidths[2]

        // Draw notes (region info)
        const noteText = `Region ${regions.indexOf(match.region) + 1}`
        ctx.fillText(noteText, currentX + 5, currentY)

        currentY += rowHeight
      })
    })

    // Draw footer
    const footerY = printHeight - margin / 2
    ctx.font = '10px Arial'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#666'
    ctx.fillText('Generated by Colorista', printWidth / 2, footerY)
  }

  useEffect(() => {
    generatePrintableSheet()
  }, [originalImage, lineArt, regions, labels, pencilMatches, title])

  const downloadSheet = async () => {
    const canvas = canvasRef.current
    if (!canvas) return

    setIsGenerating(true)
    
    // Give the canvas a moment to finish rendering
    await new Promise(resolve => setTimeout(resolve, 100))
    
    const link = document.createElement('a')
    link.download = `${title.replace(/\s+/g, '_').toLowerCase()}_coloring_guide.png`
    link.href = canvas.toDataURL('image/png', 1.0)
    link.click()
    
    setIsGenerating(false)
  }

  const printSheet = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const img = canvas.toDataURL('image/png', 1.0)
    
    printWindow.document.write(`
      <html>
        <head>
          <title>${title} - Coloring Guide</title>
          <style>
            body { margin: 0; padding: 0; }
            img { width: 100%; height: 100%; object-fit: contain; }
            @media print {
              @page { margin: 0; size: letter; }
              body { margin: 0; }
              img { width: 100%; height: 100vh; object-fit: contain; }
            }
          </style>
        </head>
        <body>
          <img src="${img}" alt="${title}" />
        </body>
      </html>
    `)
    
    printWindow.document.close()
    printWindow.focus()
    
    setTimeout(() => {
      printWindow.print()
    }, 500)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Printable Coloring Guide
          <div className="flex gap-2">
            <Button
              onClick={downloadSheet}
              disabled={isGenerating}
              size="sm"
              variant="outline"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PNG
            </Button>
            <Button
              onClick={printSheet}
              size="sm"
              variant="outline"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary">
              {regions.length} color regions
            </Badge>
            <Badge variant="secondary">
              {pencilMatches.length} pencil matches
            </Badge>
            <Badge variant="secondary">
              300 DPI print ready
            </Badge>
          </div>
          
          <div className="border rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              className="w-full h-auto bg-white"
              style={{ maxHeight: '600px' }}
            />
          </div>
          
          <div className="text-sm text-muted-foreground">
            <p>• High-resolution print format (8.5" × 11", 300 DPI)</p>
            <p>• Includes line art with numbered color regions</p>
            <p>• Complete pencil reference table with color swatches</p>
            <p>• Ready for home or professional printing</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}