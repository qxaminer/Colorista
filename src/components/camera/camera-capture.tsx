'use client'

import * as React from 'react'
import { X, Camera, SwitchCamera, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface CameraCaptureProps {
  onClose: () => void
}

export function CameraCapture({ onClose }: CameraCaptureProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = React.useState<MediaStream | null>(null)
  const [facingMode, setFacingMode] = React.useState<'user' | 'environment'>('environment')
  const [capturedImage, setCapturedImage] = React.useState<string | null>(null)

  React.useEffect(() => {
    startCamera()
    return () => {
      stopCamera()
    }
  }, [facingMode])

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.play()
      }
      
      setStream(mediaStream)
    } catch (error) {
      console.error('Error accessing camera:', error)
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
    }
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const imageData = canvas.toDataURL('image/jpeg', 0.9)
        setCapturedImage(imageData)
      }
    }
  }

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
  }

  const downloadImage = () => {
    if (capturedImage) {
      const link = document.createElement('a')
      link.download = `colorista-capture-${new Date().getTime()}.jpg`
      link.href = capturedImage
      link.click()
    }
  }

  const retakePhoto = () => {
    setCapturedImage(null)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="relative h-full w-full">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 safe-area-inset-top">
          <div className="flex items-center justify-between p-4">
            <Button
              onClick={onClose}
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
            >
              <X className="h-6 w-6" />
            </Button>
            
            {!capturedImage && (
              <Button
                onClick={toggleCamera}
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
              >
                <SwitchCamera className="h-6 w-6" />
              </Button>
            )}
          </div>
        </div>

        {/* Camera View */}
        {!capturedImage ? (
          <>
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              autoPlay
              playsInline
              muted
            />
            
            {/* Capture Button */}
            <div className="absolute bottom-0 left-0 right-0 safe-area-inset-bottom">
              <div className="flex justify-center p-8">
                <Button
                  onClick={capturePhoto}
                  size="icon"
                  className="h-16 w-16 rounded-full bg-white text-black hover:bg-gray-100"
                >
                  <Camera className="h-8 w-8" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* Captured Image View */
          <div className="flex h-full flex-col">
            <div className="flex-1 flex items-center justify-center p-4">
              <img
                src={capturedImage}
                alt="Captured"
                className="max-h-full max-w-full rounded-lg"
              />
            </div>
            
            {/* Action Buttons */}
            <div className="safe-area-inset-bottom p-4">
              <div className="flex justify-center space-x-4">
                <Button
                  onClick={retakePhoto}
                  variant="outline"
                  className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                >
                  Retake
                </Button>
                
                <Button
                  onClick={downloadImage}
                  className="bg-primary-600 hover:bg-primary-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Save
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Hidden canvas for capture */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  )
}

