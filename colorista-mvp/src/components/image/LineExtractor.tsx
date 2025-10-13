'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  processImageToLineArt, 
  downloadCanvasAsPNG,
  downloadSVG,
  getCombinedPresetOptions,
  type EdgeDetectionOptions,
  DETAIL_PRESETS
} from '@/lib/algorithms/edgeDetection';
import { 
  Download, 
  Settings, 
  Wand2, 
  Eye, 
  EyeOff,
  Loader2,
  RefreshCw,
  FileText,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

interface LineExtractorProps {
  imageFile: File;
  className?: string;
}

interface ProcessingState {
  original: HTMLCanvasElement | null;
  lineArt: HTMLCanvasElement | null;
  svgData: string | null;
  isProcessing: boolean;
  showOriginal: boolean;
  currentOptions: EdgeDetectionOptions;
  selectedQuality: 'draft' | 'good' | 'best';
}

export default function LineExtractor({ imageFile, className }: LineExtractorProps) {
  const [state, setState] = useState<ProcessingState>({
    original: null,
    lineArt: null,
    svgData: null,
    isProcessing: false,
    showOriginal: false,
    currentOptions: DETAIL_PRESETS.medium,
    selectedQuality: 'good'
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const touchHandledRef = useRef<boolean>(false);

  // Helper function for mobile-friendly button handling
  const createMobileButtonHandler = useCallback((handler: () => void) => {
    return {
      onClick: (e: React.MouseEvent) => {
        // Only handle click if touch wasn't already handled
        if (!touchHandledRef.current) {
          handler();
        }
        touchHandledRef.current = false;
      },
      onTouchEnd: (e: React.TouchEvent) => {
        e.preventDefault();
        touchHandledRef.current = true;
        handler();
        // Reset flag after a short delay
        setTimeout(() => {
          touchHandledRef.current = false;
        }, 100);
      }
    };
  }, []);

  const processImage = useCallback(async (options: EdgeDetectionOptions) => {
    setState(prev => ({ ...prev, isProcessing: true }));
    
    try {
      const result = await processImageToLineArt(imageFile, options);
      
      // Create original canvas for comparison
      const originalCanvas = document.createElement('canvas');
      const originalCtx = originalCanvas.getContext('2d');
      
      if (originalCtx) {
        const img = new Image();
        img.onload = () => {
          originalCanvas.width = img.width;
          originalCanvas.height = img.height;
          originalCtx.drawImage(img, 0, 0);
        };
        img.src = URL.createObjectURL(imageFile);
      }
      
      setState(prev => ({
        ...prev,
        original: originalCanvas,
        lineArt: result.canvas,
        svgData: result.svgData || null,
        isProcessing: false,
        currentOptions: options
      }));
      
      // Update display canvas
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          canvasRef.current.width = result.canvas.width;
          canvasRef.current.height = result.canvas.height;
          ctx.drawImage(result.canvas, 0, 0);
        }
      }
      
      toast.success('Line art extraction completed!');
    } catch (error) {
      console.error('Line extraction failed:', error);
      toast.error('Failed to extract line art. Please try again.');
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  }, [imageFile]);

  const handleDetailChange = useCallback((detail: 'low' | 'medium' | 'high') => {
    if (state.isProcessing) return; // Prevent double-click
    // Set loading state immediately for instant feedback
    setState(prev => ({ ...prev, isProcessing: true, currentOptions: { ...prev.currentOptions, detail } }));
    const options = getCombinedPresetOptions(detail, state.selectedQuality);
    processImage(options);
  }, [processImage, state.selectedQuality, state.isProcessing]);

  const handleQualityChange = useCallback((quality: 'draft' | 'good' | 'best') => {
    if (state.isProcessing) return; // Prevent double-click
    // Set loading state immediately for instant feedback
    setState(prev => ({ ...prev, isProcessing: true, selectedQuality: quality }));
    const options = getCombinedPresetOptions(state.currentOptions.detail, quality);
    processImage(options);
  }, [processImage, state.currentOptions.detail, state.isProcessing]);

  const handleDownloadPNG = useCallback(() => {
    if (state.lineArt) {
      const filename = `line-art-${state.currentOptions.detail}-${state.selectedQuality}-${Date.now()}`;
      downloadCanvasAsPNG(state.lineArt, filename);
      toast.success('PNG downloaded successfully!');
    }
  }, [state.lineArt, state.currentOptions.detail, state.selectedQuality]);

  const handleDownloadSVG = useCallback(() => {
    if (state.svgData) {
      const filename = `line-art-${state.currentOptions.detail}-${state.selectedQuality}-${Date.now()}`;
      downloadSVG(state.svgData, filename);
      toast.success('SVG downloaded successfully!');
    } else {
      toast.error('SVG not available. Enable vector output in quality settings.');
    }
  }, [state.svgData, state.currentOptions.detail, state.selectedQuality]);

  const toggleView = useCallback(() => {
    setState(prev => ({ ...prev, showOriginal: !prev.showOriginal }));
    
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        const canvasToShow = state.showOriginal ? state.lineArt : state.original;
        if (canvasToShow) {
          canvasRef.current.width = canvasToShow.width;
          canvasRef.current.height = canvasToShow.height;
          ctx.drawImage(canvasToShow, 0, 0);
        }
      }
    }
  }, [state.showOriginal, state.original, state.lineArt]);

  const getDetailDescription = (detail: string) => {
    switch (detail) {
      case 'low':
        return 'Fewer details, cleaner lines. Good for simple illustrations.';
      case 'medium':
        return 'Balanced detail level. Best for most artwork types.';
      case 'high':
        return 'Maximum detail capture. Ideal for complex artwork.';
      default:
        return '';
    }
  };

  const getQualityDescription = (quality: string) => {
    switch (quality) {
      case 'draft':
        return 'Fast processing, basic edge detection.';
      case 'good':
        return 'Balanced quality with edge preservation and smoothing.';
      case 'best':
        return 'Maximum quality with vector output and advanced filtering.';
      default:
        return '';
    }
  };

  const getDetailColor = (detail: string) => {
    switch (detail) {
      case 'low':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'medium':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'high':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'draft':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      case 'good':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'best':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  // Initial processing on mount
  React.useEffect(() => {
    if (imageFile && !state.lineArt && !state.isProcessing) {
      processImage(DETAIL_PRESETS.medium);
    }
  }, [imageFile, processImage, state.lineArt, state.isProcessing]);

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            Line Art Extraction
          </CardTitle>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Convert your photo to a line drawing using advanced edge detection
          </p>
        </CardHeader>
        <CardContent className="space-y-6 px-4 sm:px-6">
          {/* Detail Level Controls */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Detail Level</Label>
            <div className="flex flex-wrap gap-2 px-0 sm:px-0">
              {(['low', 'medium', 'high'] as const).map((detail) => (
                <Button
                  key={detail}
                  variant={state.currentOptions.detail === detail ? 'default' : 'outline'}
                  size="sm"
                  {...createMobileButtonHandler(() => handleDetailChange(detail))}
                  disabled={state.isProcessing}
                  className={`flex items-center gap-2 flex-1 sm:flex-none min-w-[80px] ${
                    state.isProcessing ? 'pointer-events-none' : ''
                  }`}
                >
                  {state.isProcessing && state.currentOptions.detail === detail && (
                    <Loader2 className="w-3 h-3 animate-spin flex-shrink-0" />
                  )}
                  <span className="truncate">{detail.charAt(0).toUpperCase() + detail.slice(1)}</span>
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getDetailColor(state.currentOptions.detail)} variant="secondary">
                {state.currentOptions.detail.toUpperCase()}
              </Badge>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {getDetailDescription(state.currentOptions.detail)}
              </span>
            </div>
          </div>

          {/* Quality Level Controls */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Processing Quality</Label>
            <div className="flex flex-wrap gap-2">
              {(['draft', 'good', 'best'] as const).map((quality) => (
                <Button
                  key={quality}
                  variant={state.selectedQuality === quality ? 'default' : 'outline'}
                  size="sm"
                  {...createMobileButtonHandler(() => handleQualityChange(quality))}
                  disabled={state.isProcessing}
                  className={`flex items-center gap-2 flex-1 sm:flex-none min-w-[80px] ${
                    state.isProcessing ? 'pointer-events-none' : ''
                  }`}
                >
                  {state.isProcessing && state.selectedQuality === quality && (
                    <Loader2 className="w-3 h-3 animate-spin flex-shrink-0" />
                  )}
                  {quality === 'best' && <Sparkles className="w-3 h-3 flex-shrink-0" />}
                  <span className="truncate">{quality.charAt(0).toUpperCase() + quality.slice(1)}</span>
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getQualityColor(state.selectedQuality)} variant="secondary">
                {state.selectedQuality.toUpperCase()}
              </Badge>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {getQualityDescription(state.selectedQuality)}
              </span>
            </div>
          </div>

          {/* Processing Status */}
          {state.isProcessing && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-sm text-blue-700 dark:text-blue-300">
                Processing image with {state.currentOptions.detail} detail level...
              </span>
            </div>
          )}

          {/* Canvas Display */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <Label className="text-sm font-medium">
                {state.showOriginal ? 'Original Image' : 'Line Art Result'}
              </Label>
              <div className="flex flex-wrap gap-2">
                {state.original && state.lineArt && (
                  <Button
                    variant="outline"
                    size="sm"
                    {...createMobileButtonHandler(toggleView)}
                    className="flex items-center gap-1 flex-1 sm:flex-none min-w-0"
                  >
                    {state.showOriginal ? (
                      <>
                        <EyeOff className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">Show Line Art</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">Show Original</span>
                      </>
                    )}
                  </Button>
                )}
                {state.lineArt && (
                  <Button
                    variant="outline"
                    size="sm"
                    {...createMobileButtonHandler(() => {
                      if (!state.isProcessing) {
                        setState(prev => ({ ...prev, isProcessing: true }));
                        processImage(state.currentOptions);
                      }
                    })}
                    disabled={state.isProcessing}
                    className={`flex items-center gap-1 flex-1 sm:flex-none min-w-0 ${
                      state.isProcessing ? 'pointer-events-none' : ''
                    }`}
                  >
                    <RefreshCw className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">Reprocess</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="relative bg-slate-50 dark:bg-slate-800 rounded-lg p-4 min-h-[300px] flex items-center justify-center">
              {state.isProcessing && !state.lineArt ? (
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-slate-400" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Converting to line art...
                  </p>
                </div>
              ) : (
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-[500px] object-contain rounded-lg shadow-sm border border-slate-200 dark:border-slate-700"
                />
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {state.lineArt && (
            <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
              <Button
                {...createMobileButtonHandler(handleDownloadPNG)}
                className="flex items-center gap-2 flex-1 sm:flex-none min-w-0"
                disabled={state.isProcessing}
              >
                <Download className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">Download PNG</span>
              </Button>
              {state.currentOptions.vectorOutput && (
                <Button
                  {...createMobileButtonHandler(handleDownloadSVG)}
                  variant="outline"
                  className="flex items-center gap-2 flex-1 sm:flex-none min-w-0"
                  disabled={state.isProcessing || !state.svgData}
                >
                  <FileText className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Download SVG</span>
                </Button>
              )}
              <Button
                variant="outline"
                {...createMobileButtonHandler(() => {
                  if (!state.isProcessing) {
                    setState(prev => ({ ...prev, isProcessing: true }));
                    processImage(state.currentOptions);
                  }
                })}
                disabled={state.isProcessing}
                className={`flex items-center gap-2 flex-1 sm:flex-none min-w-0 ${
                  state.isProcessing ? 'pointer-events-none' : ''
                }`}
              >
                <RefreshCw className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">Reprocess</span>
              </Button>
            </div>
          )}

          {/* Technical Details */}
          {state.lineArt && (
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Processing Details
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Detail Level:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100 capitalize">
                    {state.currentOptions.detail}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Quality:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100 capitalize">
                    {state.selectedQuality}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Bilateral Filter:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.currentOptions.useBilateralFilter ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Line Smoothing:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.currentOptions.lineSmoothing ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Vector Output:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.currentOptions.vectorOutput ? 'SVG Available' : 'PNG Only'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Thresholds:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.currentOptions.threshold1}-{state.currentOptions.threshold2}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Blur Sigma:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.currentOptions.sigma}
                  </p>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Bilateral Sigma:</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {state.currentOptions.bilateralSigmaColor}
                  </p>
                </div>
              </div>
              <div className="mt-3 text-xs text-slate-500 dark:text-slate-500">
                <p>
                  <strong>Algorithm:</strong> Enhanced Canny edge detection with bilateral filtering and line smoothing
                </p>
                <p>
                  <strong>Features:</strong> Edge-preserving noise reduction, morphological smoothing, vectorization
                </p>
                <p>
                  <strong>Output:</strong> Black lines on white background, PNG raster + optional SVG vector
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}