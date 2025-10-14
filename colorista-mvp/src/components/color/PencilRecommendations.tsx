'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExtractedColor } from '@/lib/algorithms/colorExtraction';
import { batchColorMatching, ColorMatchResult } from '@/lib/algorithms/colorMatching';
import { PRISMACOLOR_DATABASE } from '@/lib/data/prismacolorDatabase';
import { getPencilsByBrand, getBrandById, type PencilColor } from '@/lib/data/pencilBrands';
import { Palette, Award, Copy, Check, AlertTriangle, Star, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

interface PencilRecommendationsProps {
  artworkColors: ExtractedColor[];
  maxMatchesPerColor?: number;
  className?: string;
  selectedBrand?: string;
}

interface ColorWithMatches {
  artworkColor: ExtractedColor;
  matches: ColorMatchResult[];
}

interface ImpactRecommendation {
  pencil: ColorMatchResult;
  artworkColor: ExtractedColor;
  matchScore: number;       // Delta-E accuracy 0-100%
  coverage: number;         // Artwork coverage percentage
  impactScore: number;      // match quality × coverage
  priority: 'Critical' | 'Important' | 'Nice-to-have';
  priorityIcon: React.ReactNode;
  priorityColor: string;
}

type PriorityLevel = 'Critical' | 'Important' | 'Nice-to-have';

export default function PencilRecommendations({ 
  artworkColors, 
  maxMatchesPerColor = 3,
  className,
  selectedBrand = 'prismacolor'
}: PencilRecommendationsProps) {
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  // Get pencils for selected brand (fallback to Prismacolor database for backwards compatibility)
  const availablePencils = useMemo(() => {
    if (selectedBrand && selectedBrand !== 'prismacolor') {
      const brandPencils = getPencilsByBrand(selectedBrand);
      // Convert to format expected by colorMatching
      return brandPencils.map(pencil => ({
        id: pencil.id,
        name: pencil.name,
        brand: pencil.brand,
        rgb: pencil.rgb,
        hex: pencil.hex
      }));
    }
    return PRISMACOLOR_DATABASE;
  }, [selectedBrand]);

  const brandInfo = useMemo(() => {
    return selectedBrand ? getBrandById(selectedBrand) : null;
  }, [selectedBrand]);

  // Calculate impact-based recommendations
  const impactRecommendations = useMemo(() => {
    if (!artworkColors.length) return [];
    
    const results = batchColorMatching(artworkColors, availablePencils, 5); // Get more matches per color
    
    // Flatten all matches and calculate impact scores
    const allRecommendations: ImpactRecommendation[] = [];
    
    results.forEach(result => {
      result.matches.forEach(match => {
        const matchScore = match.matchPercentage;
        const coverage = result.artworkColor.percentage;
        const impactScore = (matchScore / 100) * coverage;
        
        // Determine priority level
        let priority: PriorityLevel;
        let priorityIcon: React.ReactNode;
        let priorityColor: string;
        
        if (coverage > 20 && matchScore > 80) {
          priority = 'Critical';
          priorityIcon = <AlertTriangle className="w-4 h-4" />;
          priorityColor = 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
        } else if (coverage > 10 || matchScore > 90) {
          priority = 'Important';
          priorityIcon = <Star className="w-4 h-4" />;
          priorityColor = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        } else {
          priority = 'Nice-to-have';
          priorityIcon = <Info className="w-4 h-4" />;
          priorityColor = 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
        }
        
        allRecommendations.push({
          pencil: match,
          artworkColor: result.artworkColor,
          matchScore,
          coverage,
          impactScore,
          priority,
          priorityIcon,
          priorityColor
        });
      });
    });
    
    // Remove duplicate pencils (keep highest impact score)
    const uniqueRecommendations = new Map<string, ImpactRecommendation>();
    
    allRecommendations.forEach(rec => {
      const existing = uniqueRecommendations.get(rec.pencil.pencilId);
      if (!existing || rec.impactScore > existing.impactScore) {
        uniqueRecommendations.set(rec.pencil.pencilId, rec);
      }
    });
    
    // Sort by impact score (highest first) and return top 10
    return Array.from(uniqueRecommendations.values())
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 10);
  }, [artworkColors]);

  // Legacy color matches for the detailed breakdown section
  const colorMatches = useMemo(() => {
    if (!artworkColors.length) return [];
    
    const results = batchColorMatching(artworkColors, availablePencils, maxMatchesPerColor);
    
    return results
      .map(result => ({
        artworkColor: result.artworkColor,
        matches: result.matches
      }))
      .sort((a, b) => b.artworkColor.percentage - a.artworkColor.percentage);
  }, [artworkColors, maxMatchesPerColor]);

  const copyToClipboard = async (text: string, type: 'hex' | 'pencil') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedColor(text);
      toast.success(`Copied ${type === 'hex' ? 'color code' : 'pencil info'} to clipboard`);
      
      setTimeout(() => setCopiedColor(null), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const getMatchQualityColor = (percentage: number): string => {
    if (percentage >= 90) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    if (percentage >= 75) return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    if (percentage >= 60) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
  };

  const getMatchQualityLabel = (percentage: number): string => {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 75) return 'Very Good';
    if (percentage >= 60) return 'Good';
    return 'Fair';
  };

  if (!impactRecommendations.length) {
    return (
      <div className={className}>
        <Card>
          <CardContent className="p-8 text-center">
            <Palette className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">
              No artwork colors available for matching. Please analyze an image first.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            {brandInfo ? `${brandInfo.shortName} Recommendations` : 'Pencil Recommendations'}
          </CardTitle>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Top 10 {brandInfo?.shortName || 'pencils'} ranked by impact score (match quality × artwork coverage).
            Prioritized for maximum artistic effect.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Impact-Based Recommendations */}
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Award className="w-4 h-4" />
              Priority Recommendations
            </h3>
            <div className="space-y-3">
              {impactRecommendations.map((rec, index) => (
                <div
                  key={`impact-${rec.pencil.pencilId}-${index}`}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group max-w-full"
                  onClick={() => copyToClipboard(`${rec.pencil.brand} ${rec.pencil.name} (${rec.pencil.pencilId})`, 'pencil')}
                >
                  {/* Mobile: Rank + Swatch in row, Desktop: All in row */}
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {/* Rank Number */}
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300 flex-shrink-0">
                      {index + 1}
                    </div>

                    {/* Pencil Color Swatch */}
                    <div
                      className="w-12 h-12 rounded-lg border-2 border-white shadow-sm flex-shrink-0"
                      style={{ backgroundColor: rec.pencil.hex }}
                    />
                  </div>

                  {/* Pencil Details */}
                  <div className="flex-1 min-w-0 w-full sm:w-auto">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {rec.pencil.name}
                      </span>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        ({rec.pencil.pencilId.replace('PC', '')})
                      </span>
                      {copiedColor === `${rec.pencil.brand} ${rec.pencil.name} (${rec.pencil.pencilId})` && (
                        <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                      )}
                      <Copy className="w-3 h-3 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </div>

                    {/* Match Stats */}
                    <div className="space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                          Match: <span className="font-medium text-slate-900 dark:text-slate-100">{rec.matchScore.toFixed(0)}%</span>
                        </span>
                        <span className="text-slate-600 dark:text-slate-400 hidden sm:block">
                          Coverage: <span className="font-medium text-slate-900 dark:text-slate-100">{rec.coverage.toFixed(1)}% of artwork</span>
                        </span>
                        <span className="text-slate-600 dark:text-slate-400 hidden sm:block">
                          Impact: <span className="font-medium text-slate-900 dark:text-slate-100">{rec.impactScore.toFixed(1)}</span>
                        </span>
                      </div>
                      
                      {/* Priority Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <Badge 
                          className={`text-xs flex items-center gap-1 ${rec.priorityColor} w-fit`}
                          variant="secondary"
                        >
                          {rec.priorityIcon}
                          {rec.priority.toUpperCase()}
                        </Badge>
                        <span className="text-xs text-slate-500 dark:text-slate-500 break-words">
                          Artwork Color: {rec.artworkColor.hex.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Summary */}
          <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 sm:p-6">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Priority Summary
            </h4>
            <div className="flex flex-col space-y-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0">
              {['Critical', 'Important', 'Nice-to-have'].map(priority => {
                const count = impactRecommendations.filter(rec => rec.priority === priority).length;
                const icon = priority === 'Critical' ? <AlertTriangle className="w-4 h-4" /> :
                           priority === 'Important' ? <Star className="w-4 h-4" /> :
                           <Info className="w-4 h-4" />;
                const colorClass = priority === 'Critical' ? 'text-red-600' :
                                 priority === 'Important' ? 'text-yellow-600' :
                                 'text-gray-600';
                
                return (
                  <div key={priority} className={`flex items-center gap-2 ${colorClass} p-2 sm:p-0`}>
                    {icon}
                    <span className="font-medium">{priority}:</span>
                    <span>{count} pencils</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 space-y-2 text-xs text-slate-500 dark:text-slate-500">
              <p><strong>Critical:</strong> {'>'}20% coverage and {'>'}80% match</p>
              <p><strong>Important:</strong> {'>'}10% coverage or {'>'}90% match</p>
              <p><strong>Nice-to-have:</strong> Everything else</p>
            </div>
          </div>

          {/* Impact Summary Statistics */}
          <div className="mt-6 p-4 sm:p-6 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Impact Analysis Summary
            </h4>
            <div className="flex flex-col space-y-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 sm:space-y-0 text-sm">
              <div className="p-3 bg-white dark:bg-slate-700 rounded-lg sm:p-0 sm:bg-transparent">
                <span className="text-slate-600 dark:text-slate-400 block break-words">Top Recommendations:</span>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {impactRecommendations.length}
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-700 rounded-lg sm:p-0 sm:bg-transparent">
                <span className="text-slate-600 dark:text-slate-400 block break-words">Avg. Match Quality:</span>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {impactRecommendations.length > 0 
                    ? (impactRecommendations.reduce((sum, rec) => sum + rec.matchScore, 0) / impactRecommendations.length).toFixed(0)
                    : 0}%
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-700 rounded-lg sm:p-0 sm:bg-transparent">
                <span className="text-slate-600 dark:text-slate-400 block break-words">Avg. Coverage:</span>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {impactRecommendations.length > 0 
                    ? (impactRecommendations.reduce((sum, rec) => sum + rec.coverage, 0) / impactRecommendations.length).toFixed(1)
                    : 0}%
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-700 rounded-lg sm:p-0 sm:bg-transparent">
                <span className="text-slate-600 dark:text-slate-400 block break-words">Top Impact Score:</span>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {impactRecommendations.length > 0 ? impactRecommendations[0].impactScore.toFixed(1) : 0}
                </p>
              </div>
            </div>
          </div>

          {/* Impact Ranking Info */}
          <div className="p-4 sm:p-6 border border-slate-200 dark:border-slate-700 rounded-lg">
            <div className="text-xs text-slate-500 dark:text-slate-500 space-y-3">
              <p className="break-words">
                <strong>Impact Score:</strong> Calculated as Match Quality × Coverage Percentage. 
                Higher scores indicate pencils with maximum artistic effect.
              </p>
              <p className="break-words">
                <strong>Match Quality:</strong> Delta-E 2000 based percentage (0-100%). 
                Higher values mean closer perceptual color matching.
              </p>
              <p className="break-words">
                <strong>Coverage:</strong> Percentage of artwork dominated by this color. 
                Higher coverage means more artistic importance.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}