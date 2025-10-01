'use client'

import { useState, useRef, useCallback } from 'react'
import type { CameraConfig, ImageProcessingOptions } from '@/types'
import { compressImage } from '@/lib/utils'

export function useCamera() {
  const [isActive, setIsActive] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const getAvailableDevices = useCallback(async () => {
    try {
      const deviceList = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = deviceList.filter(device => device.kind === 'videoinput')
      setDevices(videoDevices)
      return videoDevices
    } catch (err) {
      setError('Failed to enumerate camera devices')
      return []
    }
  }, [])

  const startCamera = useCallback(async (config: CameraConfig = { facingMode: 'environment' }) => {
    try {
      setError(null)
      
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: config.facingMode,
          width: config.width ? { ideal: config.width } : { ideal: 1920 },
          height: config.height ? { ideal: config.height } : { ideal: 1080 },
          aspectRatio: config.aspectRatio
        }
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints)
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        await videoRef.current.play()
      }
      
      setStream(mediaStream)
      setIsActive(true)
      
      return mediaStream
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to access camera'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    setIsActive(false)
    setError(null)
  }, [stream])

  const capturePhoto = useCallback(async (
    processingOptions: ImageProcessingOptions = {
      quality: 0.9,
      maxWidth: 1920,
      maxHeight: 1080,
      format: 'jpeg'
    }
  ): Promise<{ blob: Blob; dataUrl: string } | null> => {
    if (!videoRef.current || !canvasRef.current || !isActive) {
      throw new Error('Camera not active or elements not available')
    }

    try {
      const video = videoRef.current
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        throw new Error('Failed to get canvas context')
      }

      // Set canvas dimensions to video dimensions
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // Draw video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Convert to blob
      return new Promise((resolve) => {
        canvas.toBlob(async (blob) => {
          if (!blob) {
            resolve(null)
            return
          }

          let finalBlob = blob

          // Compress if needed
          if (blob.size > 1024 * 1024) { // If larger than 1MB
            finalBlob = await compressImage(
              new File([blob], 'capture.jpg'),
              processingOptions.quality,
              processingOptions.maxWidth
            )
          }

          const dataUrl = canvas.toDataURL(`image/${processingOptions.format}`, processingOptions.quality)
          
          resolve({ blob: finalBlob, dataUrl })
        }, `image/${processingOptions.format}`, processingOptions.quality)
      })
    } catch (err) {
      console.error('Failed to capture photo:', err)
      throw new Error('Failed to capture photo')
    }
  }, [isActive])

  const switchCamera = useCallback(async () => {
    if (!stream) return

    const currentTrack = stream.getVideoTracks()[0]
    const settings = currentTrack.getSettings()
    const currentFacingMode = settings.facingMode

    stopCamera()
    
    const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user'
    await startCamera({ facingMode: newFacingMode })
  }, [stream, stopCamera, startCamera])

  const hasMultipleCameras = devices.length > 1

  return {
    videoRef,
    canvasRef,
    isActive,
    stream,
    error,
    devices,
    hasMultipleCameras,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
    getAvailableDevices
  }
}

