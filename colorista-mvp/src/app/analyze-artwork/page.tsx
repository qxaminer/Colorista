'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import ImageUpload from '@/components/camera/ImageUpload';
import ColorAnalyzer from '@/components/color/ColorAnalyzer';
import PencilRecommendations from '@/components/color/PencilRecommendations';
import { ImageFile } from '@/types/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ProgressStepper from '@/components/ui/ProgressStepper';
import { ExtractedColor } from '@/lib/algorithms/colorExtraction';
import { getBrandById, getPencilsByBrand } from '@/lib/data/pencilBrands';
import { Wand2, Palette } from 'lucide-react';

// Dynamic imports for client-side only components
const ColorWheel = dynamic(() => import('@/components/color/ColorWheel'), { 
  ssr: false,
  loading: () => <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
});

const LineExtractor = dynamic(() => import('@/components/image/LineExtractor'), { 
  ssr: false,
  loading: () => <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
});


function AnalyzeArtworkContent() {
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [extractedColors, setExtractedColors] = useState<ExtractedColor[]>([]);
  const [showLineExtractor, setShowLineExtractor] = useState(false);
  const searchParams = useSearchParams();
  const selectedBrand = searchParams.get('brand') || 'prismacolor';
  const brandInfo = getBrandById(selectedBrand);
  const userPencils = getPencilsByBrand(selectedBrand);

  const handleImageSelect = (imageFile: ImageFile) => {
    setSelectedImage(imageFile);
    setExtractedColors([]); // Reset colors when new image is selected
  };

  const handleAnalysisComplete = (colors: ExtractedColor[]) => {
    setExtractedColors(colors);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <main className="container mx-auto px-4 py-8 md:py-16 overflow-x-hidden">
        <div className="max-w-4xl mx-auto space-y-8">
          <ProgressStepper currentStep={2} className="mb-8" />
          
          <div className="w-full max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Analyze Artwork
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-300">
                Upload a photo or artwork to extract colors and match to your {brandInfo?.shortName || 'pencils'}
              </p>
              {brandInfo && (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Using {brandInfo.name} for color matching
                </p>
              )}
            </div>

          <ImageUpload
            onImageSelect={handleImageSelect}
            sampleImagePath="/samples/artwork-portrait.jpg"
            className="w-full"
          />

          {/* Line Extraction Feature */}
          {selectedImage && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="w-5 h-5" />
                  Convert to Line Drawing
                </CardTitle>
                <CardDescription>
                  Transform your photo into a clean line drawing perfect for coloring
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!showLineExtractor ? (
                  <div className="text-center">
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                      Extract line art from your image using advanced edge detection
                    </p>
                    <Button 
                      onClick={() => setShowLineExtractor(true)}
                      onTouchStart={() => setShowLineExtractor(true)}
                      className="flex items-center gap-2 min-h-[44px]"
                    >
                      <Wand2 className="w-4 h-4" />
                      Convert to Line Drawing
                    </Button>
                  </div>
                ) : (
                  <LineExtractor 
                    imageFile={selectedImage.file}
                    className="w-full"
                  />
                )}
              </CardContent>
            </Card>
          )}

          {/* Color Analysis */}
          {selectedImage && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Color Analysis
                </CardTitle>
                <CardDescription>
                  Extract and analyze colors from your artwork
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ColorAnalyzer
                  imageFile={selectedImage}
                  onAnalysisComplete={handleAnalysisComplete}
                  className="w-full"
                />
              </CardContent>
            </Card>
          )}

          {extractedColors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Interactive Color Wheel
                </CardTitle>
                <CardDescription>
                  Click on artwork colors (circles) to see pencil recommendations. Squares represent your pencil collection.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="w-full flex flex-col items-center gap-6 overflow-x-hidden">
                  {/* First wheel - Artwork colors only */}
                  <div className="w-full flex flex-col items-center">
                    <h4 className="text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Artwork Colors</h4>
                    <ColorWheel 
                      artworkColors={extractedColors}
                      pencils={[]}
                      className="w-full"
                    />
                  </div>
                  
                  {/* Second wheel - User pencils only */}
                  <div className="w-full flex flex-col items-center">
                    <h4 className="text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Your {brandInfo?.shortName || 'Pencils'}</h4>
                    <ColorWheel 
                      artworkColors={[]}
                      pencils={userPencils}
                      className="w-full"
                    />
                  </div>
                </div>
                
                {/* Legend */}
                <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-4 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div>
                    <span>Artwork Colors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 border-2 border-white"></div>
                    <span>Your {brandInfo?.shortName || 'Pencils'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {extractedColors.length > 0 && (
            <PencilRecommendations
              artworkColors={extractedColors}
              maxMatchesPerColor={3}
              className="w-full"
              selectedBrand={selectedBrand}
            />
          )}

          </div>
        </div>
      </main>
    </div>
  );
}

export default function AnalyzeArtwork() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-600 dark:text-slate-400">Loading...</p>
      </div>
    </div>}>
      <AnalyzeArtworkContent />
    </Suspense>
  );
}