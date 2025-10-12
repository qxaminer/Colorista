'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  detectColorRegions, 
  createRegionDetectionOptions,
  type ColorRegion,
  type RegionDetectionOptions 
} from '@/lib/algorithms/regionDetection';
import { findBestMatches } from '@/lib/algorithms/colorMatching';
import { getPencilsByBrand } from '@/lib/data/pencilBrands';
import { 
  Palette, 
  Settings, 
  Eye, 
  EyeOff,
  Wand2,
  Loader2,
  Download,
  FileImage
} from 'lucide-react';
import { toast } from 'sonner';

interface ColoringGuideGeneratorProps {
  imageFile: File;
  extractedColors: any[];
  selectedBrand: string;
  className?: string;
  onGuideGenerated?: (canvas: HTMLCanvasElement) => void;
}

interface PencilMatch {
  region: ColorRegion;
  pencilName: string;
  pencilNumber: string;
  color: string;
  number: number; // 1-8 for the legend
}

interface GeneratorState {
  regions: ColorRegion[];
  pencilMatches: PencilMatch[];
  isProcessing: boolean;
  showRegions: boolean;
  showNumbers: boolean;
  showLineArt: boolean;
  regionOpacity: number;
  currentCanvas: HTMLCanvasElement | null;
  regionOptions: RegionDetectionOptions;
}

export default function ColoringGuideGenerator({
  imageFile,
  extractedColors,
  selectedBrand,
  className,
  onGuideGenerated
}: ColoringGuideGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageCanvas, setImageCanvas] = useState<HTMLCanvasElement | null>(null);
  const [state, setState] = useState<GeneratorState>({
    regions: [],
    pencilMatches: [],
    isProcessing: false,
    showRegions: true,
    showNumbers: true,
    showLineArt: true,
    regionOpacity: 0.3,
    currentCanvas: null,
    regionOptions: createRegionDetectionOptions({
      numClusters: 8,
      minRegionSize: 200,
      boundarySimplification: 2.0,
      colorSimilarityThreshold: 20
    })
  });

  const availablePencils = getPencilsByBrand(selectedBrand);

  // Calculate region center point
  const getRegionCenter = (region: ColorRegion) => {
    if (region.boundary.length === 0) return { x: 0, y: 0 };
    
    const sumX = region.boundary.reduce((sum, point) => sum + point.x, 0);
    const sumY = region.boundary.reduce((sum, point) => sum + point.y, 0);
    
    return {
      x: Math.round(sumX / region.boundary.length),
      y: Math.round(sumY / region.boundary.length)
    };
  };

  const processImage = useCallback(async () => {
    setState(prev => ({ ...prev, isProcessing: true }));

    try {
      // Load original image
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = URL.createObjectURL(imageFile);
      });

      // Create canvas and get image data
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) throw new Error('Could not get canvas context');

      tempCanvas.width = img.width;
      tempCanvas.height = img.height;
      tempCtx.drawImage(img, 0, 0);
      
      const imageData = tempCtx.getImageData(0, 0, img.width, img.height);

      // Detect color regions
      const regions = detectColorRegions(imageData, state.regionOptions);
      console.log(`Detected ${regions.length} color regions`);

      // Limit to 8 regions for the numbered system
      const limitedRegions = regions.slice(0, 8);

      // Match regions to pencils and assign numbers
      const pencilMatches: PencilMatch[] = limitedRegions.map((region, index) => {
        const matches = findBestMatches(
          [region.dominantColor.r, region.dominantColor.g, region.dominantColor.b],
          availablePencils,
          1
        );
        
        const bestMatch = matches[0];
        return {
          region,
          pencilName: bestMatch?.name || 'Unknown',
          pencilNumber: bestMatch?.pencilId.replace(/^[A-Z]+/, '') || '?',
          color: bestMatch?.hex || '#000000',
          number: index + 1 // Numbers 1-8
        };
      });

      // Store the canvas for later use
      setImageCanvas(tempCanvas);

      setState(prev => ({
        ...prev,
        regions: limitedRegions,
        pencilMatches,
        isProcessing: false
      }));

      toast.success(`Generated guide with ${limitedRegions.length} numbered regions`);
    } catch (error) {
      console.error('Failed to process image:', error);
      toast.error('Failed to generate coloring guide');
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  }, [imageFile, selectedBrand, state.regionOptions, availablePencils]);

  const renderGuide = useCallback(() => {
    if (!canvasRef.current || state.regions.length === 0 || !imageCanvas) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Add extra height for legend (150px)
    const legendHeight = 150;
    canvas.width = imageCanvas.width;
    canvas.height = imageCanvas.height + legendHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw original image if enabled (as background)
    if (state.showLineArt) {
      ctx.drawImage(imageCanvas, 0, 0);
    }

    // Draw regions if enabled
    if (state.showRegions) {
      ctx.globalAlpha = state.regionOpacity;
      
      for (const region of state.regions) {
        if (region.boundary.length < 3) continue;

        ctx.fillStyle = `rgb(${region.dominantColor.r}, ${region.dominantColor.g}, ${region.dominantColor.b})`;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(region.boundary[0].x, region.boundary[0].y);
        for (let i = 1; i < region.boundary.length; i++) {
          ctx.lineTo(region.boundary[i].x, region.boundary[i].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
    }

    // Draw numbered labels if enabled
    if (state.showNumbers) {
      state.pencilMatches.forEach((match) => {
        const center = getRegionCenter(match.region);
        
        // Large bold numbers with white fill and black stroke
        ctx.font = 'bold 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Black stroke (4px)
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.strokeText(match.number.toString(), center.x, center.y);
        
        // White fill
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(match.number.toString(), center.x, center.y);
      });
    }

    // Draw legend at bottom
    const legendY = imageCanvas.height + 20;
    
    // Legend background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillRect(0, imageCanvas.height, canvas.width, legendHeight);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, imageCanvas.height, canvas.width, legendHeight);

    // Legend title
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('PENCILS NEEDED:', 20, legendY);

    // Legend items
    const itemsPerRow = Math.ceil(state.pencilMatches.length / 2);
    const itemWidth = (canvas.width - 40) / itemsPerRow;
    
    state.pencilMatches.forEach((match, index) => {
      const row = Math.floor(index / itemsPerRow);
      const col = index % itemsPerRow;
      const x = 20 + (col * itemWidth);
      const y = legendY + 35 + (row * 25);
      
      // Number circle
      ctx.fillStyle = match.color;
      ctx.beginPath();
      ctx.arc(x + 10, y + 8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Number text in circle
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(match.number.toString(), x + 10, y + 8);
      
      // Pencil info
      ctx.fillStyle = '#1a1a1a';
      ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${match.pencilNumber} ${match.pencilName}`, x + 25, y + 8);
    });

    // Update current canvas
    setState(prev => ({ ...prev, currentCanvas: canvas }));
    onGuideGenerated?.(canvas);
  }, [
    imageCanvas,
    state.regions,
    state.pencilMatches,
    state.showLineArt,
    state.showRegions,
    state.showNumbers,
    state.regionOpacity,
    onGuideGenerated
  ]);

  // Auto-render when state changes
  useEffect(() => {
    if (state.regions.length > 0) {
      renderGuide();
    }
  }, [renderGuide, state.regions.length]);

  const handleRegionSettingChange = useCallback((setting: string, value: any) => {
    setState(prev => ({
      ...prev,
      regionOptions: {
        ...prev.regionOptions,
        [setting]: value
      }
    }));
  }, []);

  const handleToggle = useCallback((setting: keyof GeneratorState) => {
    setState(prev => ({ ...prev, [setting]: !prev[setting] }));
  }, []);

  const handleOpacityChange = useCallback((value: number[]) => {
    setState(prev => ({ ...prev, regionOpacity: value[0] }));
  }, []);

  const downloadGuide = useCallback(() => {
    if (!state.currentCanvas) return;

    state.currentCanvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `numbered-coloring-guide-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success('Numbered coloring guide downloaded successfully!');
      }
    }, 'image/png');
  }, [state.currentCanvas]);

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Numbered Coloring Guide Generator
          </CardTitle>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Generate professional coloring guides with numbered regions and pencil legend
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Generation Controls */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button
                onClick={processImage}
                disabled={state.isProcessing}
                className="flex items-center gap-2"
              >
                {state.isProcessing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Wand2 className="w-4 h-4" />
                )}
                {state.regions.length === 0 ? 'Generate Numbered Guide' : 'Regenerate'}
              </Button>
              
              {state.regions.length > 0 && (
                <Button
                  variant="outline"
                  onClick={downloadGuide}
                  className="flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download PNG
                </Button>
              )}
            </div>

            {state.isProcessing && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <span className="text-sm text-blue-700 dark:text-blue-300">
                  Analyzing image and generating numbered coloring guide...
                </span>
              </div>
            )}
          </div>

          {/* Region Detection Settings */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Region Detection (Max 8 regions)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">Color Clusters: {state.regionOptions.numClusters}</Label>
                <Slider
                  value={[state.regionOptions.numClusters]}
                  onValueChange={([value]) => handleRegionSettingChange('numClusters', value)}
                  min={4}
                  max={8}
                  step={1}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Min Region Size: {state.regionOptions.minRegionSize}</Label>
                <Slider
                  value={[state.regionOptions.minRegionSize]}
                  onValueChange={([value]) => handleRegionSettingChange('minRegionSize', value)}
                  min={100}
                  max={500}
                  step={50}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Display Controls */}
          {state.regions.length > 0 && (
            <div className="space-y-4">
              <Label className="text-sm font-medium">Display Options</Label>
              
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={state.showLineArt ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleToggle('showLineArt')}
                  className="flex items-center gap-2"
                >
                  {state.showLineArt ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Line Art
                </Button>
                
                <Button
                  variant={state.showRegions ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleToggle('showRegions')}
                  className="flex items-center gap-2"
                >
                  {state.showRegions ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Regions
                </Button>
                
                <Button
                  variant={state.showNumbers ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleToggle('showNumbers')}
                  className="flex items-center gap-2"
                >
                  {state.showNumbers ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Numbers
                </Button>
              </div>

              {state.showRegions && (
                <div className="space-y-2">
                  <Label className="text-xs">Region Opacity: {Math.round(state.regionOpacity * 100)}%</Label>
                  <Slider
                    value={[state.regionOpacity]}
                    onValueChange={handleOpacityChange}
                    min={0.1}
                    max={0.8}
                    step={0.05}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          )}

          {/* Preview Canvas */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Preview</Label>
            <div className="relative bg-slate-50 dark:bg-slate-800 rounded-lg p-4 min-h-[400px] flex items-center justify-center">
              {state.regions.length === 0 ? (
                <div className="text-center">
                  <FileImage className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Generate a numbered guide to see the preview
                  </p>
                </div>
              ) : (
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-[600px] object-contain rounded-lg shadow-sm border border-slate-200 dark:border-slate-700"
                />
              )}
            </div>
          </div>

          {/* Statistics */}
          {state.regions.length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Generation Statistics
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Numbered Regions:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.regions.length}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Pencils Needed:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.pencilMatches.length}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Pencil Brand:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedBrand.charAt(0).toUpperCase() + selectedBrand.slice(1)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Canvas Size:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {imageCanvas?.width || 0}×{imageCanvas?.height || 0}
                  </p>
                </div>
              </div>
              
              {state.pencilMatches.length > 0 && (
                <div className="mt-4">
                  <h5 className="font-medium text-slate-900 dark:text-slate-100 mb-2">
                    Pencil Legend Preview
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {state.pencilMatches.map((match) => (
                      <Badge 
                        key={match.number}
                        variant="secondary" 
                        className="text-xs flex items-center gap-1"
                        style={{ backgroundColor: `${match.color}20`, borderColor: match.color }}
                      >
                        <span className="font-bold">{match.number}.</span>
                        {match.pencilNumber} {match.pencilName}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}