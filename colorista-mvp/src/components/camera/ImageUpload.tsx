'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Camera, X, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { ImageFile, UploadState } from '@/types/image';
import { validateImageFile, formatFileSize, createImagePreview } from '@/lib/utils/imageValidation';

interface ImageUploadProps {
  onImageSelect?: (imageFile: ImageFile) => void;
  sampleImagePath?: string;
  className?: string;
}

export default function ImageUpload({ onImageSelect, sampleImagePath, className }: ImageUploadProps) {
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    setUploadState('uploading');

    try {
      // Validate the file
      const validationError = validateImageFile(file);
      if (validationError) {
        toast.error(validationError.message);
        setUploadState('error');
        return;
      }

      // Create preview
      const preview = await createImagePreview(file);
      
      const imageFile: ImageFile = {
        file,
        preview,
        name: file.name,
        size: file.size,
        type: file.type
      };

      setSelectedImage(imageFile);
      setUploadState('success');
      onImageSelect?.(imageFile);
      toast.success('Image uploaded successfully!');

    } catch (error) {
      console.error('Error processing image:', error);
      toast.error('Failed to process image. Please try again.');
      setUploadState('error');
    }
  }, [onImageSelect]);

  const handleSampleImageLoad = useCallback(async () => {
    if (!sampleImagePath) return;
    
    setUploadState('uploading');
    
    try {
      // Fetch the sample image
      const response = await fetch(sampleImagePath);
      if (!response.ok) {
        throw new Error('Failed to load sample image');
      }
      
      const blob = await response.blob();
      const fileName = sampleImagePath.split('/').pop() || 'sample-image.jpg';
      const file = new File([blob], fileName, { type: blob.type });
      
      await handleFileSelect(file);
    } catch (error) {
      console.error('Error loading sample image:', error);
      toast.error('Failed to load sample image. Please try uploading your own.');
      setUploadState('error');
    }
  }, [sampleImagePath, handleFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 1) {
      toast.error('Please upload only one image at a time.');
      return;
    }
    
    if (files.length === 1) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 1) {
      handleFileSelect(files[0]);
    }
    // Reset input value to allow re-uploading the same file
    e.target.value = '';
  }, [handleFileSelect]);

  const handleRemoveImage = useCallback(() => {
    setSelectedImage(null);
    setUploadState('idle');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/heic"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {selectedImage ? (
        <Card className="w-full">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={selectedImage.preview}
                  alt={selectedImage.name}
                  className="w-full h-64 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                />
                <Button
                  onClick={handleRemoveImage}
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2 h-8 w-8 p-0 bg-white/90 hover:bg-white dark:bg-slate-800/90 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-2">
                <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                  {selectedImage.name}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {formatFileSize(selectedImage.size)} • {selectedImage.type}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={triggerFileInput} variant="outline" className="flex-1 min-w-0">
                  <Upload className="mr-2 h-4 w-4 flex-shrink-0" />
                  <span className="truncate">Upload Different Image</span>
                </Button>
                {sampleImagePath && (
                  <Button onClick={handleSampleImageLoad} variant="outline" className="sm:min-w-[120px]">
                    <ImageIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                    Try Sample
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card
          className={`w-full transition-colors cursor-pointer border-2 border-dashed ${
            isDragOver
              ? 'border-blue-400 bg-blue-50 dark:bg-blue-950 dark:border-blue-600'
              : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
          } ${uploadState === 'uploading' ? 'pointer-events-none opacity-75' : ''}`}
          onClick={triggerFileInput}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <CardContent className="p-8 md:p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                  {uploadState === 'uploading' ? (
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera className="w-8 h-8 text-slate-600 dark:text-slate-400" />
                  )}
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {uploadState === 'uploading' ? 'Processing Image...' : 'Upload Image'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm">
                    Drag and drop an image here, or click to select a file
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    Supports JPG, PNG, HEIC • Max 10MB
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm px-4 sm:px-0">
                <Button 
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerFileInput();
                  }}
                  disabled={uploadState === 'uploading'}
                  className="flex-1 min-w-0"
                >
                  <Upload className="mr-2 h-4 w-4 flex-shrink-0" />
                  <span className="truncate">Select File</span>
                </Button>
                
                {sampleImagePath && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSampleImageLoad();
                    }}
                    variant="outline"
                    disabled={uploadState === 'uploading'}
                    className="flex-1 sm:min-w-[120px] min-w-0"
                  >
                    <ImageIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">Try Sample</span>
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}