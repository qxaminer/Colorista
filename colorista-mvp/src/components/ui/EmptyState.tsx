import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  FileImage, 
  Upload, 
  Palette, 
  Camera,
  Lightbulb,
  ArrowRight
} from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'secondary';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'secondary';
  };
  tips?: string[];
  className?: string;
}

/**
 * Reusable empty state component with optional actions and tips
 */
export default function EmptyState({
  icon: Icon = FileImage,
  title,
  description,
  action,
  secondaryAction,
  tips,
  className = ''
}: EmptyStateProps) {
  return (
    <div className={`flex items-center justify-center min-h-[400px] p-8 ${className}`}>
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-8 text-center space-y-6">
          {/* Icon */}
          <div className="w-16 h-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
            <Icon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
          </div>
          
          {/* Title and Description */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
              {description}
            </p>
          </div>
          
          {/* Actions */}
          {(action || secondaryAction) && (
            <div className="flex flex-col sm:flex-row gap-3 justify-center px-4 sm:px-0">
              {action && (
                <Button
                  onClick={action.onClick}
                  variant={action.variant || 'default'}
                  className="flex items-center gap-2 w-full sm:w-auto min-w-0"
                  size="default"
                >
                  {action.label}
                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                </Button>
              )}
              {secondaryAction && (
                <Button
                  onClick={secondaryAction.onClick}
                  variant={secondaryAction.variant || 'outline'}
                  className="flex items-center gap-2 w-full sm:w-auto min-w-0"
                  size="default"
                >
                  {secondaryAction.label}
                </Button>
              )}
            </div>
          )}
          
          {/* Tips */}
          {tips && tips.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-start gap-2 text-left">
                <Lightbulb className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tips:
                  </p>
                  <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                    {tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <span className="text-slate-400 mt-1">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Pre-configured empty states for common scenarios
 */

export function ImageUploadEmptyState({ onUpload, onTrySample }: {
  onUpload: () => void;
  onTrySample: () => void;
}) {
  return (
    <EmptyState
      icon={Upload}
      title="Upload an Image to Get Started"
      description="Select a photo or artwork to extract colors and find matching colored pencils"
      action={{
        label: "Upload Image",
        onClick: onUpload
      }}
      secondaryAction={{
        label: "Try Sample",
        onClick: onTrySample,
        variant: "outline"
      }}
      tips={[
        "Works best with clear, well-lit images",
        "Supports JPG, PNG, and HEIC formats",
        "Try our sample images for quick testing"
      ]}
    />
  );
}

export function ColorAnalysisEmptyState({ onAnalyze }: {
  onAnalyze: () => void;
}) {
  return (
    <EmptyState
      icon={Palette}
      title="Ready to Analyze Colors"
      description="Extract the dominant colors from your uploaded artwork using advanced color analysis"
      action={{
        label: "Analyze Colors",
        onClick: onAnalyze
      }}
      tips={[
        "Extracts up to 8 dominant colors",
        "Shows color percentages and RGB values",
        "Click any color to copy its hex code"
      ]}
    />
  );
}

export function LineArtEmptyState({ onConvert }: {
  onConvert: () => void;
}) {
  return (
    <EmptyState
      icon={Camera}
      title="Convert to Line Drawing"
      description="Transform your photo into clean line art perfect for coloring using advanced edge detection"
      action={{
        label: "Convert to Line Art",
        onClick: onConvert
      }}
      tips={[
        "Choose detail level: Low, Medium, or High",
        "Adjust quality for better results",
        "Download as PNG or SVG format"
      ]}
    />
  );
}

export function NoResultsEmptyState({ onRetry }: {
  onRetry: () => void;
}) {
  return (
    <EmptyState
      icon={FileImage}
      title="No Results Found"
      description="We couldn't find any results. Try adjusting your settings or uploading a different image."
      action={{
        label: "Try Again",
        onClick: onRetry,
        variant: "outline"
      }}
      tips={[
        "Make sure the image has clear colors",
        "Try a different image or adjust settings",
        "Check that the file isn't corrupted"
      ]}
    />
  );
}