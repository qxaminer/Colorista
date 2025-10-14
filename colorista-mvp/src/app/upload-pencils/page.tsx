'use client';

import { useState } from 'react';
import Link from 'next/link';
import ImageUpload from '@/components/camera/ImageUpload';
import { ImageFile } from '@/types/image';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import ProgressStepper from '@/components/ui/ProgressStepper';
import { ArrowRight, Plus } from 'lucide-react';
import { getAllBrands, getBrandById, addCustomPencil } from '@/lib/data/pencilBrands';

export default function UploadPencils() {
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customPencil, setCustomPencil] = useState({
    id: '',
    number: '',
    name: '',
    hex: '#000000',
    family: '',
    lightfastness: 'I' as const
  });

  const brands = getAllBrands();

  const handleImageSelect = (imageFile: ImageFile) => {
    setSelectedImage(imageFile);
  };

  const handleBrandSelect = (brandId: string) => {
    setSelectedBrand(brandId);
    setShowCustomForm(brandId === 'custom');
  };

  const handleAddCustomPencil = () => {
    if (customPencil.name && customPencil.number && customPencil.hex) {
      // Convert hex to RGB
      const hex = customPencil.hex.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);

      addCustomPencil({
        id: `CUSTOM_${Date.now()}`,
        number: customPencil.number,
        name: customPencil.name,
        rgb: [r, g, b] as [number, number, number],
        hex: customPencil.hex,
        family: customPencil.family || 'Custom',
        lightfastness: customPencil.lightfastness
      });

      // Reset form
      setCustomPencil({
        id: '',
        number: '',
        name: '',
        hex: '#000000',
        family: '',
        lightfastness: 'I'
      });
    }
  };

  const selectedBrandInfo = selectedBrand ? getBrandById(selectedBrand) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <main className="container mx-auto px-4 sm:px-6 py-8 md:py-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <ProgressStepper currentStep={1} className="mb-8" />
          
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Upload Pencils
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-300">
                Select your pencil brand and upload a photo to build your personal color database.
              </p>
            </div>

            {/* Brand Selection */}
            <Card>
              <CardHeader>
                <CardTitle>1. Select Your Pencil Brand</CardTitle>
                <CardDescription>
                  Choose the brand of colored pencils you want to use for color matching
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 px-4 sm:px-6">
                <div className="space-y-2">
                  <Label htmlFor="brand-select">Pencil Brand</Label>
                  <Select onValueChange={handleBrandSelect} value={selectedBrand}>
                    <SelectTrigger id="brand-select" className="w-full max-w-full">
                      <SelectValue placeholder="Choose a pencil brand..." />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{brand.name}</span>
                            <span className="text-sm text-slate-500 hidden sm:block">{brand.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedBrandInfo && (
                  <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <h4 className="font-medium text-slate-900 dark:text-slate-100">
                      {selectedBrandInfo.name}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {selectedBrandInfo.description}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                      {selectedBrandInfo.pencils.length} pencils available
                    </p>
                  </div>
                )}

                {/* Custom Pencil Form */}
                {showCustomForm && (
                  <div className="mt-6 p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                    <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-4">
                      Add Custom Pencil
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="pencil-number">Pencil Number</Label>
                        <Input
                          id="pencil-number"
                          placeholder="e.g., 001"
                          value={customPencil.number}
                          onChange={(e) => setCustomPencil({...customPencil, number: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pencil-name">Pencil Name</Label>
                        <Input
                          id="pencil-name"
                          placeholder="e.g., Red"
                          value={customPencil.name}
                          onChange={(e) => setCustomPencil({...customPencil, name: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pencil-color">Color</Label>
                        <Input
                          id="pencil-color"
                          type="color"
                          value={customPencil.hex}
                          onChange={(e) => setCustomPencil({...customPencil, hex: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pencil-family">Color Family</Label>
                        <Input
                          id="pencil-family"
                          placeholder="e.g., Red"
                          value={customPencil.family}
                          onChange={(e) => setCustomPencil({...customPencil, family: e.target.value})}
                        />
                      </div>
                    </div>
                    <Button 
                      onClick={handleAddCustomPencil}
                      className="mt-4"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Pencil
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Image Upload - Only show if brand is selected */}
            {selectedBrand && (
              <Card>
                <CardHeader>
                  <CardTitle>2. Upload Pencils Photo</CardTitle>
                  <CardDescription>
                    Upload a photo of your colored pencil collection
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ImageUpload
                    onImageSelect={handleImageSelect}
                    sampleImagePath="/samples/colored-pencils-12.jpg"
                    className="w-full"
                  />
                </CardContent>
              </Card>
            )}

            {selectedImage && selectedBrand && (
              <div className="flex justify-center">
                <Link href={`/analyze-artwork?brand=${selectedBrand}`}>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                    Continue to Analysis
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}