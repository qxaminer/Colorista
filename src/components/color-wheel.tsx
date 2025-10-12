'use client'

import { useEffect, useRef } from 'react'

interface ColorWheelProps {
  userPencils: Array<{ name: string; number: string; hex: string; hue: number }>
  dominantHue?: number
  dominantColor?: string
}

export function ColorWheel({ userPencils, dominantHue = 0, dominantColor = '#EE204D' }: ColorWheelProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const p5Instance = useRef<any>(null)

  useEffect(() => {
    // Dynamically load p5.js
    const loadP5 = async () => {
      if (typeof window !== 'undefined' && !window.p5) {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.7.0/p5.min.js'
        script.async = true
        document.head.appendChild(script)
        
        script.onload = () => {
          initSketch()
        }
      } else {
        initSketch()
      }
    }

    const initSketch = () => {
      if (!canvasRef.current || p5Instance.current) return

      const sketch = (p: any) => {
        let angle = 0

        p.setup = () => {
          const canvas = p.createCanvas(400, 400)
          canvas.parent(canvasRef.current)
          p.angleMode(p.DEGREES)
          p.colorMode(p.HSB, 360, 100, 100)
        }

        p.draw = () => {
          p.background(250)
          p.translate(p.width / 2, p.height / 2)

          // Draw color wheel
          const wheelRadius = 150
          const segments = 360
          p.noStroke()

          for (let i = 0; i < segments; i++) {
            p.fill(i, 80, 90)
            p.arc(0, 0, wheelRadius * 2, wheelRadius * 2, i, i + 1)
          }

          // Draw center circle with dominant color
          p.fill(dominantColor)
          p.circle(0, 0, 100)
          
          // Add white border
          p.noFill()
          p.stroke(255)
          p.strokeWeight(3)
          p.circle(0, 0, 100)

          // Draw user pencils as dots around the wheel
          p.noStroke()
          userPencils.forEach((pencil) => {
            const radius = wheelRadius + 30
            const x = radius * p.cos(pencil.hue)
            const y = radius * p.sin(pencil.hue)
            
            p.fill(pencil.hex)
            p.circle(x, y, 16)
            p.stroke(255)
            p.strokeWeight(2)
            p.noFill()
            p.circle(x, y, 16)
            p.noStroke()
          })

          // Draw rotating needle
          p.push()
          p.rotate(dominantHue + angle)
          p.stroke(255)
          p.strokeWeight(4)
          p.line(0, 0, 0, -wheelRadius + 10)
          
          // Needle tip
          p.fill(255)
          p.noStroke()
          p.circle(0, -wheelRadius + 10, 12)
          p.pop()

          // Subtle rotation animation
          angle += 0.2
        }
      }

      // @ts-ignore
      p5Instance.current = new window.p5(sketch)
    }

    loadP5()

    return () => {
      if (p5Instance.current) {
        p5Instance.current.remove()
        p5Instance.current = null
      }
    }
  }, [userPencils, dominantHue, dominantColor])

  return (
    <div className="flex items-center justify-center">
      <div ref={canvasRef} className="color-wheel-canvas" />
    </div>
  )
}

declare global {
  interface Window {
    p5: any;
  }
}





