'use client'

import * as React from 'react'
import { Download, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = React.useState(false)
  const [isInstalled, setIsInstalled] = React.useState(false)

  React.useEffect(() => {
    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone) {
      setIsInstalled(true)
      return
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      
      // Show install prompt after a delay
      setTimeout(() => {
        const dismissed = localStorage.getItem('pwa-install-dismissed')
        if (!dismissed) {
          setShowPrompt(true)
        }
      }, 10000) // Show after 10 seconds
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setShowPrompt(false)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    try {
      await deferredPrompt.prompt()
      const choiceResult = await deferredPrompt.userChoice
      
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt')
      } else {
        console.log('User dismissed the install prompt')
      }
      
      setDeferredPrompt(null)
      setShowPrompt(false)
    } catch (error) {
      console.error('Error during install prompt:', error)
    }
  }

  const dismissPrompt = () => {
    setShowPrompt(false)
    localStorage.setItem('pwa-install-dismissed', 'true')
  }

  // Don't show anything if app is installed
  if (isInstalled) {
    return null
  }

  // Show install button in header
  if (deferredPrompt && !showPrompt) {
    return (
      <Button
        onClick={handleInstall}
        variant="outline"
        size="icon"
        className="h-10 w-10"
        title="Install Colorista App"
      >
        <Download className="h-4 w-4" />
      </Button>
    )
  }

  // Show install prompt banner
  if (showPrompt && deferredPrompt) {
    return (
      <Card className="fixed bottom-4 left-4 right-4 z-50 bg-white dark:bg-gray-800 shadow-xl border-primary-200 dark:border-primary-700">
        <div className="p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
              <Download className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            </div>
            
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Install Colorista
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Add to your home screen for quick access and offline use.
              </p>
              
              <div className="flex items-center space-x-3 mt-3">
                <Button
                  onClick={handleInstall}
                  size="sm"
                  className="bg-primary-600 hover:bg-primary-700"
                >
                  Install
                </Button>
                
                <Button
                  onClick={dismissPrompt}
                  variant="ghost"
                  size="sm"
                  className="text-gray-500"
                >
                  Not now
                </Button>
              </div>
            </div>
            
            <Button
              onClick={dismissPrompt}
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  return null
}

