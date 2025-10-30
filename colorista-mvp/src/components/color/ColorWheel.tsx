'use client';

import React, { useRef, useEffect, useState } from 'react';
import p5 from 'p5';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExtractedColor } from '@/lib/algorithms/colorExtraction';
import { 
  PencilColor, 
  positionOnWheel, 
  findClosestPencils,
  calculateProximity,
  MOCK_PENCIL_DATA 
} from '@/lib/utils/colorPositioning';
import { Palette, Target } from 'lucide-react';

interface ColorWheelProps {
  artworkColors: ExtractedColor[];
  pencils?: PencilColor[];
  className?: string;
}

interface Tooltip {
  visible: boolean;
  x: number;
  y: number;
  content: string;
}

export default function ColorWheel({ 
  artworkColors, 
  pencils, 
  className 
}: ColorWheelProps) {
  // Use mock data only when pencils is undefined, not when it's an empty array
  const pencilsToUse = pencils === undefined ? MOCK_PENCIL_DATA : pencils;
  const containerRef = useRef<HTMLDivElement>(null);
  const p5InstanceRef = useRef<p5 | null>(null);
  const selectedColorRef = useRef<ExtractedColor | null>(null);
  const [tooltip, setTooltip] = useState<Tooltip>({ visible: false, x: 0, y: 0, content: '' });
  const [selectedColor, setSelectedColor] = useState<ExtractedColor | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    
    console.log('ColorWheel useEffect running, creating new p5 instance');

    const sketch = (p: p5) => {
      // Get parent container width dynamically for responsive sizing
      const container = containerRef.current;
      const containerWidth = container?.clientWidth || 375;
      const isMobile = window.innerWidth < 640;
      
      // Mobile: Use full container width minus padding (max 340px)
      // Desktop: Can be larger (max 400px)
      const maxMobileWidth = Math.min(containerWidth - 32, 340);
      const maxDesktopWidth = Math.min(containerWidth - 32, 400);
      let canvasSize = isMobile ? maxMobileWidth : maxDesktopWidth;
      
      // Ensure canvas is not too small
      canvasSize = Math.max(canvasSize, 200);
      
      let wheelRadius = canvasSize * 0.4;
      let centerX = canvasSize / 2;
      let centerY = canvasSize / 2;
      let animationFrame = 0;

      p.setup = () => {
        const canvas = p.createCanvas(canvasSize, canvasSize);
        canvas.parent(containerRef.current!);
        // Ensure unique canvas ID to prevent conflicts
        const uniqueId = `colorWheel-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        canvas.canvas.id = uniqueId;
        p.frameRate(60);
      };

      p.windowResized = () => {
        if (containerRef.current) {
          // Use same responsive sizing logic as initial setup
          const container = containerRef.current;
          const containerWidth = container.clientWidth;
          const isMobile = window.innerWidth < 640;
          
          // Mobile: Use full container width minus padding (max 340px)
          // Desktop: Can be larger (max 400px)
          const maxMobileWidth = Math.min(containerWidth - 32, 340);
          const maxDesktopWidth = Math.min(containerWidth - 32, 400);
          canvasSize = isMobile ? maxMobileWidth : maxDesktopWidth;
          
          // Ensure canvas is not too small
          canvasSize = Math.max(canvasSize, 200);
          
          wheelRadius = canvasSize * 0.4;
          centerX = canvasSize / 2;
          centerY = canvasSize / 2;
          p.resizeCanvas(canvasSize, canvasSize);
        }
      };

      p.draw = () => {
        p.background(248, 250, 252); // slate-50
        animationFrame += 0.02;

        // Draw color wheel background
        drawColorWheel(p);
        
        // Draw pencil markers
        drawPencilMarkers(p);
        
        // Draw artwork color markers  
        drawArtworkMarkers(p);
        
        // Draw proximity lines
        drawProximityLines(p);
        
        // Draw center dot
        p.fill(100);
        p.noStroke();
        p.circle(centerX, centerY, 8);
      };

      function drawColorWheel(p: p5) {
        p.strokeWeight(1);
        p.stroke(200, 100);
        
        // Draw concentric circles for saturation levels
        for (let r = wheelRadius * 0.2; r <= wheelRadius; r += wheelRadius * 0.2) {
          p.noFill();
          p.circle(centerX, centerY, r * 2);
        }
        
        // Draw hue divisions
        for (let angle = 0; angle < 360; angle += 30) {
          const rad = (angle * Math.PI) / 180;
          const x1 = centerX + Math.cos(rad) * wheelRadius * 0.8;
          const y1 = centerY + Math.sin(rad) * wheelRadius * 0.8;
          const x2 = centerX + Math.cos(rad) * wheelRadius;
          const y2 = centerY + Math.sin(rad) * wheelRadius;
          
          p.line(x1, y1, x2, y2);
        }
      }

      function drawPencilMarkers(p: p5) {
        pencilsToUse.forEach(pencil => {
          const pos = positionOnWheel(pencil.rgb, centerX, centerY, wheelRadius);
          
          // Pulsing animation for pencils
          const pulse = 1 + Math.sin(animationFrame * 2) * 0.1;
          const size = 8 * pulse;
          
          // Pencil marker - square shape
          p.fill(pencil.rgb[0], pencil.rgb[1], pencil.rgb[2]);
          p.stroke(255);
          p.strokeWeight(2);
          p.rectMode(p.CENTER);
          p.square(pos.x, pos.y, size);
          
          // Label for closer pencils
          if (selectedColorRef.current) {
            const distance = calculateProximity(selectedColorRef.current.rgb, pencil.rgb);
            if (distance < 100) {
              p.fill(0);
              p.noStroke();
              p.textAlign(p.CENTER);
              p.textSize(8);
              p.text(pencil.name.substring(0, 8), pos.x, pos.y + 15);
            }
          }
        });
      }

      function drawArtworkMarkers(p: p5) {
        artworkColors.forEach((color, index) => {
          const pos = positionOnWheel(color.rgb, centerX, centerY, wheelRadius);
          
          // Artwork marker - circle shape with percentage-based size
          const baseSize = 12;
          const size = baseSize + (color.percentage / 10) * 8; // Larger for more dominant colors
          
          // Glow effect for selected color
          if (selectedColorRef.current === color) {
            p.fill(255, 255, 255, 100);
            p.noStroke();
            p.circle(pos.x, pos.y, size + 8);
          }
          
          p.fill(color.rgb[0], color.rgb[1], color.rgb[2]);
          p.stroke(255);
          p.strokeWeight(3);
          p.circle(pos.x, pos.y, size);
          
          // Inner white dot
          p.fill(255);
          p.noStroke();
          p.circle(pos.x, pos.y, 4);
          
          // Percentage label
          p.fill(0);
          p.textAlign(p.CENTER);
          p.textSize(10);
          p.text(`${color.percentage.toFixed(0)}%`, pos.x, pos.y - size/2 - 8);
        });
      }

      function drawProximityLines(p: p5) {
        if (!selectedColorRef.current) return;
        
        const selectedPos = positionOnWheel(selectedColorRef.current.rgb, centerX, centerY, wheelRadius);
        const closestPencils = findClosestPencils(selectedColorRef.current.rgb, pencilsToUse, 3);
        
        closestPencils.forEach((pencil, index) => {
          const pencilPos = positionOnWheel(pencil.rgb, centerX, centerY, wheelRadius);
          
          // Line opacity based on proximity (closer = more opaque)
          const maxDistance = 255 * Math.sqrt(3); // Max possible RGB distance
          const opacity = Math.max(50, 255 - (pencil.distance / maxDistance) * 200);
          
          // Animated dashed line
          p.stroke(100, 100, 255, opacity);
          p.strokeWeight(2);
          
          const segments = 10;
          const dx = (pencilPos.x - selectedPos.x) / segments;
          const dy = (pencilPos.y - selectedPos.y) / segments;
          
          for (let i = 0; i < segments; i += 2) {
            const x1 = selectedPos.x + dx * i;
            const y1 = selectedPos.y + dy * i;
            const x2 = selectedPos.x + dx * (i + 1);
            const y2 = selectedPos.y + dy * (i + 1);
            
            if (i + 1 < segments) {
              p.line(x1, y1, x2, y2);
            }
          }
        });
      }

      p.mousePressed = () => {
        // Check if clicked on an artwork color
        artworkColors.forEach(color => {
          const pos = positionOnWheel(color.rgb, centerX, centerY, wheelRadius);
          const distance = p.dist(p.mouseX, p.mouseY, pos.x, pos.y);
          
          if (distance < 15) {
            const newSelection = selectedColorRef.current === color ? null : color;
            selectedColorRef.current = newSelection;
            setSelectedColor(newSelection);
          }
        });
      };

      p.mouseMoved = () => {
        type HoveredItem = { content: string; x: number; y: number };
        let hoveredItem: HoveredItem | null = null;
        
        // Check artwork colors
        artworkColors.forEach(color => {
          const pos = positionOnWheel(color.rgb, centerX, centerY, wheelRadius);
          const distance = p.dist(p.mouseX, p.mouseY, pos.x, pos.y);
          
          if (distance < 15) {
            hoveredItem = {
              content: `Artwork Color: ${color.hex.toUpperCase()}\\n${color.percentage.toFixed(1)}% of image\\nRGB(${color.rgb.join(', ')})`,
              x: p.mouseX,
              y: p.mouseY
            };
          }
        });
        
        // Check pencils
        if (!hoveredItem) {
          pencilsToUse.forEach(pencil => {
            const pos = positionOnWheel(pencil.rgb, centerX, centerY, wheelRadius);
            const distance = p.dist(p.mouseX, p.mouseY, pos.x, pos.y);
            
            if (distance < 10) {
              hoveredItem = {
                content: `${pencil.brand} ${pencil.name}\\n${pencil.hex.toUpperCase()}\\nRGB(${pencil.rgb.join(', ')})`,
                x: p.mouseX,
                y: p.mouseY
              };
            }
          });
        }
        
        if (hoveredItem !== null) {
          setTooltip({
            visible: true,
            x: (hoveredItem as HoveredItem).x,
            y: (hoveredItem as HoveredItem).y,
            content: (hoveredItem as HoveredItem).content
          });
        } else {
          setTooltip(prev => ({ ...prev, visible: false }));
        }
      };
    };

    // Clean up any existing p5 instance and DOM elements first
    if (p5InstanceRef.current) {
      console.log('Removing existing p5 instance');
      p5InstanceRef.current.remove();
      p5InstanceRef.current = null;
    }
    
    // Also manually remove any leftover canvas elements in the container
    if (containerRef.current) {
      const existingCanvases = containerRef.current.querySelectorAll('canvas');
      console.log(`Found ${existingCanvases.length} existing canvas elements, removing them`);
      existingCanvases.forEach(canvas => canvas.remove());
    }

    console.log('Creating new p5 instance');
    p5InstanceRef.current = new p5(sketch);

    return () => {
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove();
        p5InstanceRef.current = null;
      }
    };
  }, [artworkColors, pencilsToUse]);

  // Keep ref in sync with state
  useEffect(() => {
    selectedColorRef.current = selectedColor;
  }, [selectedColor]);

  const getRecommendations = () => {
    if (!selectedColor) return [];
    return findClosestPencils(selectedColor.rgb, pencilsToUse, 3);
  };

  const recommendations = getRecommendations();

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Interactive Color Wheel
          </CardTitle>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Click on artwork colors (circles) to see pencil recommendations. Squares represent your pencil collection.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="relative overflow-x-hidden">
            <div ref={containerRef} className="w-full flex flex-col items-center gap-4 overflow-x-hidden" />
            
            {/* Tooltip */}
            {tooltip.visible && (
              <div 
                className="absolute z-10 px-2 py-1 text-xs bg-black text-white rounded pointer-events-none whitespace-pre-line"
                style={{ 
                  left: tooltip.x + 10, 
                  top: tooltip.y - 10,
                  transform: 'translateY(-100%)'
                }}
              >
                {tooltip.content}
              </div>
            )}
          </div>

          {/* Recommendations Panel */}
          {selectedColor && recommendations.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 space-y-4">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Best Pencil Matches for {selectedColor.hex.toUpperCase()}
              </h3>
              <div className="flex flex-col space-y-2">
                {recommendations.map((pencil, index) => (
                  <div key={pencil.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-white dark:bg-slate-700 rounded-lg">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        #{index + 1}
                      </span>
                      <div 
                        className="w-6 h-6 rounded border border-slate-300 dark:border-slate-600"
                        style={{ backgroundColor: pencil.hex }}
                      />
                      <div className="flex-1 sm:flex-initial">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {pencil.brand} {pencil.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {pencil.hex.toUpperCase()} • Match: {Math.max(0, 100 - (pencil.distance / 255) * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-4 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div>
              <span>Artwork Colors</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 border-2 border-white"></div>
              <span>Your Pencils</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-blue-400"></div>
              <span>Color Proximity</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}