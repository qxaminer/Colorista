'use client'

import * as React from 'react'
import { ChromePicker, CompactPicker } from 'react-color'
import { Copy, Eye, Palette } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { hexToRgb, rgbToHsl, generateColorPalette } from '@/lib/utils'

export function ColorPicker() {
  const [color, setColor] = React.useState('#3B82F6')
  const [showAdvanced, setShowAdvanced] = React.useState(false)
  const [palette, setPalette] = React.useState<string[]>([])

  React.useEffect(() => {
    setPalette(generateColorPalette(color))
  }, [color])

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // TODO: Show toast notification
      console.log('Copied to clipboard:', text)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const rgb = hexToRgb(color)
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null

  return (
    <div className="space-y-6">
      {/* Color Display */}
      <div className="flex items-center space-x-4">
        <div
          className="w-20 h-20 rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-lg"
          style={{ backgroundColor: color }}
        />
        
        <div className="flex-1 space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">HEX:</span>
            <Button
              onClick={() => copyToClipboard(color)}
              variant="ghost"
              size="sm"
              className="h-8 px-2 font-mono text-sm"
            >
              {color} <Copy className="h-3 w-3 ml-2" />
            </Button>
          </div>
          
          {rgb && (
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">RGB:</span>
              <Button
                onClick={() => copyToClipboard(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)}
                variant="ghost"
                size="sm"
                className="h-8 px-2 font-mono text-sm"
              >
                {rgb.r}, {rgb.g}, {rgb.b} <Copy className="h-3 w-3 ml-2" />
              </Button>
            </div>
          )}
          
          {hsl && (
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">HSL:</span>
              <Button
                onClick={() => copyToClipboard(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`)}
                variant="ghost"
                size="sm"
                className="h-8 px-2 font-mono text-sm"
              >
                {hsl.h}°, {hsl.s}%, {hsl.l}% <Copy className="h-3 w-3 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Color Picker Toggle */}
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
          Color Picker
        </h4>
        <Button
          onClick={() => setShowAdvanced(!showAdvanced)}
          variant="outline"
          size="sm"
        >
          <Eye className="h-4 w-4 mr-2" />
          {showAdvanced ? 'Simple' : 'Advanced'}
        </Button>
      </div>

      {/* Color Picker */}
      <div className="flex justify-center">
        {showAdvanced ? (
          <ChromePicker
            color={color}
            onChange={(newColor) => setColor(newColor.hex)}
            disableAlpha
          />
        ) : (
          <CompactPicker
            color={color}
            onChange={(newColor) => setColor(newColor.hex)}
          />
        )}
      </div>

      {/* Generated Palette */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Palette className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          <h5 className="font-semibold text-gray-900 dark:text-white">
            Generated Palette
          </h5>
        </div>
        
        <div className="grid grid-cols-5 gap-2">
          {palette.map((paletteColor, index) => (
            <button
              key={index}
              className="group relative aspect-square rounded-lg border-2 border-gray-200 dark:border-gray-600 overflow-hidden transition-transform hover:scale-105 active:scale-95"
              style={{ backgroundColor: paletteColor }}
              onClick={() => setColor(paletteColor)}
            >
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              <div className="absolute bottom-1 left-1 right-1 text-xs font-mono text-white bg-black/50 rounded px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                {paletteColor}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => copyToClipboard(palette.join(', '))}
          variant="outline"
          size="sm"
        >
          <Copy className="h-4 w-4 mr-2" />
          Copy Palette
        </Button>
        
        <Button
          onClick={() => {
            const randomColor = `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`
            setColor(randomColor)
          }}
          variant="outline"
          size="sm"
        >
          <Palette className="h-4 w-4 mr-2" />
          Random Color
        </Button>
      </div>
    </div>
  )
}

