'use client'

import { useCallback, useState } from 'react'
import { hexToRgb, rgbToHsl, rgbToHex } from '@/lib/utils'
import type { ColorAnalysisResult, ColorData } from '@/types'

export function useColorAnalysis() {
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const analyzeImageColors = useCallback(async (
    imageElement: HTMLImageElement,
    sampleSize: number = 100
  ): Promise<ColorAnalysisResult | null> => {
    try {
      setAnalyzing(true)
      setError(null)

      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        throw new Error('Failed to get canvas context')
      }

      // Set canvas size to image size
      canvas.width = imageElement.width
      canvas.height = imageElement.height

      // Draw image to canvas
      ctx.drawImage(imageElement, 0, 0)

      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      // Sample colors from the image
      const colorCounts: { [key: string]: { count: number; rgb: { r: number; g: number; b: number } } } = {}
      const step = Math.max(1, Math.floor(data.length / (sampleSize * 4)))

      for (let i = 0; i < data.length; i += step * 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const a = data[i + 3]

        // Skip transparent pixels
        if (a < 128) continue

        const hex = rgbToHex(r, g, b)
        
        if (colorCounts[hex]) {
          colorCounts[hex].count++
        } else {
          colorCounts[hex] = { count: 1, rgb: { r, g, b } }
        }
      }

      // Sort colors by frequency
      const sortedColors = Object.entries(colorCounts)
        .sort(([, a], [, b]) => b.count - a.count)
        .slice(0, 10) // Take top 10 colors

      // Convert to ColorData format
      const dominantColors: ColorData[] = sortedColors.map(([hex, data], index) => {
        const hsl = rgbToHsl(data.rgb.r, data.rgb.g, data.rgb.b)
        return {
          hex,
          rgb: data.rgb,
          hsl,
          prominence: data.count / sortedColors[0][1].count,
          position: undefined // Would need pixel position tracking for this
        }
      })

      // Calculate average color
      const totalPixels = sortedColors.reduce((sum, [, data]) => sum + data.count, 0)
      let avgR = 0, avgG = 0, avgB = 0

      sortedColors.forEach(([, data]) => {
        const weight = data.count / totalPixels
        avgR += data.rgb.r * weight
        avgG += data.rgb.g * weight
        avgB += data.rgb.b * weight
      })

      const averageColor = rgbToHex(Math.round(avgR), Math.round(avgG), Math.round(avgB))

      // Calculate analysis metrics
      let totalBrightness = 0
      let totalSaturation = 0
      let warmCount = 0
      let coolCount = 0

      dominantColors.forEach(color => {
        totalBrightness += color.hsl.l
        totalSaturation += color.hsl.s
        
        // Determine color temperature based on hue
        const hue = color.hsl.h
        if ((hue >= 0 && hue <= 60) || (hue >= 300 && hue <= 360)) {
          warmCount++
        } else if (hue >= 180 && hue <= 270) {
          coolCount++
        }
      })

      const avgBrightness = totalBrightness / dominantColors.length
      const avgSaturation = totalSaturation / dominantColors.length
      const temperature = warmCount > coolCount ? 'warm' : coolCount > warmCount ? 'cool' : 'neutral'

      // Calculate contrast (simplified)
      const contrast = dominantColors.length > 1 
        ? Math.abs(dominantColors[0].hsl.l - dominantColors[dominantColors.length - 1].hsl.l)
        : 0

      const result: ColorAnalysisResult = {
        dominantColors,
        palette: dominantColors.map(c => c.hex),
        averageColor,
        colorCount: dominantColors.length,
        analysis: {
          brightness: avgBrightness,
          saturation: avgSaturation,
          temperature,
          contrast
        }
      }

      return result

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze colors'
      setError(errorMessage)
      console.error('Color analysis error:', err)
      return null
    } finally {
      setAnalyzing(false)
    }
  }, [])

  const analyzeImageFromUrl = useCallback(async (imageUrl: string): Promise<ColorAnalysisResult | null> => {
    return new Promise((resolve) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      img.onload = async () => {
        const result = await analyzeImageColors(img)
        resolve(result)
      }
      
      img.onerror = () => {
        setError('Failed to load image')
        resolve(null)
      }
      
      img.src = imageUrl
    })
  }, [analyzeImageColors])

  const analyzeImageFromFile = useCallback(async (file: File): Promise<ColorAnalysisResult | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      
      reader.onload = async (e) => {
        if (e.target?.result) {
          const result = await analyzeImageFromUrl(e.target.result as string)
          resolve(result)
        } else {
          resolve(null)
        }
      }
      
      reader.onerror = () => {
        setError('Failed to read file')
        resolve(null)
      }
      
      reader.readAsDataURL(file)
    })
  }, [analyzeImageFromUrl])

  const getColorHarmony = useCallback((baseColor: string, type: 'complementary' | 'triadic' | 'analogous' | 'split-complementary') => {
    const rgb = hexToRgb(baseColor)
    if (!rgb) return []

    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
    const baseHue = hsl.h
    let harmonies: number[] = []

    switch (type) {
      case 'complementary':
        harmonies = [(baseHue + 180) % 360]
        break
      case 'triadic':
        harmonies = [(baseHue + 120) % 360, (baseHue + 240) % 360]
        break
      case 'analogous':
        harmonies = [(baseHue + 30) % 360, (baseHue - 30 + 360) % 360]
        break
      case 'split-complementary':
        harmonies = [(baseHue + 150) % 360, (baseHue + 210) % 360]
        break
    }

    return harmonies.map(hue => {
      // Convert HSL back to RGB and then to hex
      const newHsl = { h: hue, s: hsl.s, l: hsl.l }
      // This is a simplified conversion - in practice you'd want a proper HSL to RGB converter
      return `hsl(${newHsl.h}, ${newHsl.s}%, ${newHsl.l}%)`
    })
  }, [])

  return {
    analyzing,
    error,
    analyzeImageColors,
    analyzeImageFromUrl,
    analyzeImageFromFile,
    getColorHarmony
  }
}

