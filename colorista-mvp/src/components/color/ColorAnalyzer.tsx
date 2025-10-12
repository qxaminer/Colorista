'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageFile } from '@/types/image';
import { extractDominantColors, ExtractedColor } from '@/lib/algorithms/colorExtraction';
import { Palette, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface ColorAnalyzerProps {
  imageFile: ImageFile;
  onAnalysisComplete?: (colors: ExtractedColor[]) => void;
  className?: string;
}

export default function ColorAnalyzer({ imageFile, onAnalysisComplete, className }: ColorAnalyzerProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractedColors, setExtractedColors] = useState<ExtractedColor[]>([]);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  const handleAnalyzeColors = async () => {
    setIsAnalyzing(true);
    
    try {
      const result = await extractDominantColors(imageFile.file, 8);
      setExtractedColors(result.colors);
      onAnalysisComplete?.(result.colors);
      toast.success(`Extracted ${result.colors.length} dominant colors from ${result.totalPixels.toLocaleString()} pixels`);
    } catch (error) {
      console.error('Color analysis failed:', error);
      toast.error('Failed to analyze colors. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyColorToClipboard = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedColor(hex);
      toast.success(`Copied ${hex} to clipboard`);
      
      // Reset copied state after 2 seconds
      setTimeout(() => setCopiedColor(null), 2000);
    } catch (error) {
      toast.error('Failed to copy color to clipboard');
    }
  };

  const getContrastTextColor = (rgb: [number, number, number]): string => {
    // Calculate relative luminance
    const [r, g, b] = rgb.map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.5 ? 'text-slate-900' : 'text-white';
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Color Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {!extractedColors.length ? (
            <div className="text-center space-y-4">
              <p className="text-slate-600 dark:text-slate-400">
                Extract the dominant colors from your uploaded artwork
              </p>
              <Button
                onClick={handleAnalyzeColors}
                disabled={isAnalyzing}
                size="lg"
                className="bg-green-600 hover:bg-green-700"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Analyzing Colors...
                  </>
                ) : (
                  <>
                    <Palette className="mr-2 w-4 h-4" />
                    Analyze Colors
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Dominant Colors ({extractedColors.length})
                </h3>
                <Button
                  onClick={handleAnalyzeColors}
                  variant="outline"
                  size="sm"
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <div className="w-4 h-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Re-analyze'
                  )}
                </Button>
              </div>

              {/* Desktop Grid Layout */}
              <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-4">
                {extractedColors.map((color, index) => (
                  <div
                    key={`${color.hex}-${index}`}
                    className="group relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => copyColorToClipboard(color.hex)}
                  >
                    <div
                      className="h-24 w-full transition-transform group-hover:scale-105"
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="p-3 bg-white dark:bg-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
                          {color.hex.toUpperCase()}
                        </span>
                        {copiedColor === color.hex ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {color.percentage.toFixed(1)}% of image
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        RGB({color.rgb.join(', ')})
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile Layout */}
              <div className="md:hidden space-y-3">
                {extractedColors.map((color, index) => (
                  <div
                    key={`${color.hex}-${index}-mobile`}
                    className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    onClick={() => copyColorToClipboard(color.hex)}
                  >
                    <div
                      className="w-12 h-12 rounded-lg border border-slate-200 dark:border-slate-600 flex-shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
                          {color.hex.toUpperCase()}
                        </span>
                        {copiedColor === color.hex ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {color.percentage.toFixed(1)}% • RGB({color.rgb.join(', ')})
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Color Palette Preview */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Color Palette
                </h4>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 h-16">
                  {extractedColors.map((color, index) => (
                    <div
                      key={`palette-${color.hex}-${index}`}
                      className="flex-1 cursor-pointer hover:scale-105 transition-transform origin-bottom"
                      style={{ backgroundColor: color.hex }}
                      onClick={() => copyColorToClipboard(color.hex)}
                      title={`${color.hex} (${color.percentage.toFixed(1)}%)`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}