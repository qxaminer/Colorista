'use client'

import { useState } from 'react'
import { Palette } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ColorWheel } from '@/components/color-wheel'

// Mock Prismacolor Data
const PRISMACOLOR_COLORS = [
  { name: "Scarlet Lake", number: "PC923", hex: "#EE204D", hue: 348 },
  { name: "Poppy Red", number: "PC922", hex: "#E4003A", hue: 348 },
  { name: "Orange", number: "PC918", hex: "#FF6600", hue: 24 },
  { name: "Pumpkin Orange", number: "PC1032", hex: "#FF8833", hue: 30 },
  { name: "Canary Yellow", number: "PC916", hex: "#FFD700", hue: 51 },
  { name: "Yellow Chartreuse", number: "PC1004", hex: "#CCFF00", hue: 75 },
  { name: "Limepeel", number: "PC1005", hex: "#99CC00", hue: 80 },
  { name: "Grass Green", number: "PC909", hex: "#33AA55", hue: 135 },
  { name: "True Green", number: "PC910", hex: "#008833", hue: 145 },
  { name: "Aquamarine", number: "PC905", hex: "#00CCA8", hue: 168 },
  { name: "True Blue", number: "PC903", hex: "#0066CC", hue: 210 },
  { name: "Light Cerulean Blue", number: "PC904", hex: "#4488EE", hue: 215 },
  { name: "Violet", number: "PC932", hex: "#8833CC", hue: 270 },
  { name: "Violet Blue", number: "PC933", hex: "#6633AA", hue: 260 },
  { name: "Magenta", number: "PC930", hex: "#EE1188", hue: 325 },
  { name: "Process Red", number: "PC994", hex: "#DD0055", hue: 335 },
  { name: "Indigo Blue", number: "PC901", hex: "#334488", hue: 225 },
  { name: "Dark Purple", number: "PC931", hex: "#551188", hue: 275 },
]

// Mock matches for demo
const MOCK_MATCHES = [
  { color: PRISMACOLOR_COLORS[0], percentage: 94 }, // Scarlet Lake
  { color: PRISMACOLOR_COLORS[1], percentage: 87 }, // Poppy Red
  { color: PRISMACOLOR_COLORS[14], percentage: 72 }, // Magenta
]

export default function HomePage() {
  const [stage, setStage] = useState<'idle' | 'pencils-loaded' | 'artwork-analyzed'>('idle')
  const [userPencils, setUserPencils] = useState<typeof PRISMACOLOR_COLORS>([])
  const [matches, setMatches] = useState(MOCK_MATCHES)
  const [pencilImage, setPencilImage] = useState<string>('')
  const [artworkImage, setArtworkImage] = useState<string>('')

  const handleLoadSamplePencils = (imageFile: string = 'pencils.jpg') => {
    // Simulate loading a pencil collection
    setUserPencils(PRISMACOLOR_COLORS.slice(0, 12)) // Load first 12 as "detected"
    setPencilImage(`/samples/${imageFile}`)
    setStage('pencils-loaded')
  }

  const handleLoadSampleArtwork = (imageFile: string = 'finished_example.jpg') => {
    // Load artwork image first, analysis happens when user clicks button
    setArtworkImage(`/samples/${imageFile}`)
    setStage('pencils-loaded') // Stay in loaded state, not analyzed yet
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-violet-600 to-purple-800">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-3">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
              <Palette className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Huey Color Matcher
          </h1>
          <p className="text-lg text-purple-100">
            Match your artwork to your Prismacolor pencil collection
          </p>
        </header>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Step 1: Pencil Collection */}
          <Card className="p-6 bg-white/95 backdrop-blur">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Step 1: Your Pencil Collection
              </h2>
              <p className="text-gray-600 text-sm">
                Upload a photo of your pencils or try a sample
              </p>
            </div>

            <div className="space-y-3">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors cursor-pointer">
                <p className="text-gray-500 mb-2">📸 Drag & Drop Pencil Photo Here</p>
                <p className="text-sm text-gray-400">or click to browse</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 border-t border-gray-300"></div>
                <span className="text-sm text-gray-500">OR USE SAMPLE</span>
                <div className="flex-1 border-t border-gray-300"></div>
              </div>

              <Button
                onClick={() => handleLoadSamplePencils('pencils.jpg')}
                variant="outline"
                className="w-full"
                disabled={stage !== 'idle'}
              >
                📦 Load Sample Pencil Collection
              </Button>

              {stage !== 'idle' && (
                <>
                  {pencilImage && (
                    <div className="rounded-lg overflow-hidden border-2 border-green-200 mb-3 bg-white">
                      <img 
                        src={pencilImage} 
                        alt="Your pencil collection" 
                        className="w-full h-auto object-contain max-h-96"
                      />
                    </div>
                  )}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <p className="text-green-800 font-medium">
                      ✓ Detected {userPencils.length} Prismacolor pencils in your collection!
                    </p>
                    <p className="text-xs text-green-700 mt-1">
                      Now upload artwork to find matches from these pencils
                    </p>
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Step 2: Artwork Upload */}
          {stage !== 'idle' && (
            <Card className="p-6 bg-white/95 backdrop-blur">
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Step 2: Match Your Artwork
                </h2>
                <p className="text-gray-600 text-sm">
                  Upload artwork to find the best pencil matches
                </p>
              </div>

              <div className="space-y-3">
                {artworkImage ? (
                  <div className="rounded-lg overflow-hidden border-2 border-purple-300 bg-white">
                    <img 
                      src={artworkImage} 
                      alt="Your artwork" 
                      className="w-full h-auto object-contain max-h-96"
                    />
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors cursor-pointer">
                    <p className="text-gray-500 mb-2">🎨 Drag & Drop Artwork Here</p>
                    <p className="text-sm text-gray-400">or click to browse</p>
                  </div>
                )}

                {!artworkImage && (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 border-t border-gray-300"></div>
                      <span className="text-sm text-gray-500">OR USE SAMPLE</span>
                      <div className="flex-1 border-t border-gray-300"></div>
                    </div>

                    <Button
                      onClick={() => handleLoadSampleArtwork('finished_example.jpg')}
                      variant="outline"
                      className="w-full"
                    >
                      🖼️ Load Sample Artwork (Colored)
                    </Button>
                  </>
                )}

                {artworkImage && stage !== 'artwork-analyzed' && (
                  <Button
                    onClick={() => {
                      setMatches(MOCK_MATCHES)
                      setStage('artwork-analyzed')
                    }}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    size="lg"
                  >
                    ✨ Analyze Colors & Find Matches
                  </Button>
                )}
              </div>
            </Card>
          )}

          {/* Color Wheel and Results */}
          {stage === 'artwork-analyzed' && (
            <>
              {/* Prominent Pencil Recommendations */}
              <Card className="p-6 bg-gradient-to-br from-purple-500 to-violet-500 text-white border-4 border-purple-300 shadow-2xl">
                <div className="text-center mb-6">
                  <h2 className="text-3xl font-bold mb-2">
                    ✏️ Recommended Pencils
                  </h2>
                  <p className="text-purple-100 text-lg">
                    Use these Prismacolor pencils from your collection
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {matches.map((match, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-5 bg-white/95 backdrop-blur rounded-xl shadow-lg border-2 border-purple-200"
                    >
                      <div className="flex-shrink-0">
                        <div className="text-3xl font-bold text-purple-600 bg-purple-100 rounded-full w-14 h-14 flex items-center justify-center">
                          {index + 1}
                        </div>
                      </div>
                      <div
                        className="w-20 h-20 rounded-xl border-3 border-gray-300 shadow-md flex-shrink-0"
                        style={{ backgroundColor: match.color.hex }}
                      />
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-1">
                          {match.color.name}
                        </h3>
                        <p className="text-lg text-gray-600 font-mono font-semibold">
                          {match.color.number}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {index === 0 ? '🎨 Primary color - Use for main areas' : 
                           index === 1 ? '✨ Secondary - Shading & accents' : 
                           '🌟 Tertiary - Highlights & details'}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-4xl font-bold text-purple-600">
                          {match.percentage}%
                        </div>
                        <p className="text-sm text-gray-600 font-semibold">match</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-white/20 backdrop-blur rounded-lg border-2 border-white/30">
                  <p className="text-center text-white font-semibold">
                    💡 <span className="text-yellow-200">Pro Tip:</span> Start with your highest match percentage for base colors, 
                    then layer in the others for depth and dimension
                  </p>
                </div>
              </Card>

              {/* Artwork Preview with Color Analysis */}
              <Card className="p-6 bg-white/95 backdrop-blur">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  📊 Color Analysis & Distribution
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Artwork with markers */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                      Your Artwork
                    </h3>
                    <div className="relative rounded-xl overflow-hidden border-2 border-gray-200">
                      <img 
                        src={artworkImage} 
                        alt="Analyzed artwork" 
                        className="w-full"
                      />
                      {/* Color zone markers */}
                      <div className="absolute top-4 left-4 w-6 h-6 rounded-full border-4 border-white shadow-lg" 
                           style={{ backgroundColor: matches[0]?.color.hex }}>
                      </div>
                      <div className="absolute top-1/2 right-4 w-6 h-6 rounded-full border-4 border-white shadow-lg" 
                           style={{ backgroundColor: matches[1]?.color.hex }}>
                      </div>
                      <div className="absolute bottom-4 left-1/3 w-6 h-6 rounded-full border-4 border-white shadow-lg" 
                           style={{ backgroundColor: matches[2]?.color.hex }}>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      Colored dots show where each pencil color appears most
                    </p>
                  </div>

                  {/* Color Wheel */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                      Color Wheel Analysis
                    </h3>
                    <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-6">
                      <ColorWheel 
                        userPencils={userPencils}
                        dominantHue={matches[0]?.color.hue || 0}
                        dominantColor={matches[0]?.color.hex || '#EE204D'}
                      />
                      <div className="text-center mt-4">
                        <p className="text-sm text-gray-600">
                          Dominant: <span className="font-mono font-semibold">{matches[0]?.color.hex}</span>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {userPencils.length} pencils available in your collection
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

