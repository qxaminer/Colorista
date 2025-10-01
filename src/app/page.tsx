'use client'

import { useState, useRef } from 'react'
import { Camera, Upload, Palette, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { CameraCapture } from '@/components/camera/camera-capture'
import { ColorPicker } from '@/components/color/color-picker'
import { ProjectsGrid } from '@/components/projects/projects-grid'
import { InstallPrompt } from '@/components/pwa/install-prompt'

export default function HomePage() {
  const [showCamera, setShowCamera] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // TODO: Handle file upload and color analysis
      console.log('File selected:', file.name)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <Palette className="h-8 w-8 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Colorista
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Art Color Matching
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <InstallPrompt />
          </div>
        </header>

        {/* Welcome Card */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-primary-500 to-secondary-500 border-0 text-white">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <Sparkles className="h-10 w-10" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">Welcome to Colorista</h2>
              <p className="text-primary-100">
                Capture, analyze, and match colors from your artwork with precision.
                Perfect for artists, designers, and color enthusiasts.
              </p>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Button
            onClick={() => setShowCamera(true)}
            size="lg"
            className="h-24 flex-col space-y-2 bg-primary-600 hover:bg-primary-700"
          >
            <Camera className="h-8 w-8" />
            <span className="text-base font-medium">Take Photo</span>
          </Button>
          
          <Button
            onClick={handleFileUpload}
            size="lg"
            variant="outline"
            className="h-24 flex-col space-y-2 border-2 hover:bg-primary-50 dark:hover:bg-primary-950"
          >
            <Upload className="h-8 w-8" />
            <span className="text-base font-medium">Upload Image</span>
          </Button>
        </div>

        {/* Color Picker Section */}
        <Card className="p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Color Tools
            </h3>
            <Button
              onClick={() => setShowColorPicker(!showColorPicker)}
              variant="outline"
              size="sm"
            >
              {showColorPicker ? 'Hide' : 'Show'} Picker
            </Button>
          </div>
          {showColorPicker && <ColorPicker />}
        </Card>

        {/* Recent Projects */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Projects
          </h3>
          <ProjectsGrid />
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Camera Modal */}
        {showCamera && (
          <CameraCapture onClose={() => setShowCamera(false)} />
        )}
      </div>
    </div>
  )
}

