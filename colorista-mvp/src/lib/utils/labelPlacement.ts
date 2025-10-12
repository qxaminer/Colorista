/**
 * Smart Label Placement System for Guided Coloring Sheets
 * Handles intelligent positioning of labels with leader lines to avoid overlaps
 */

import type { Point, ColorRegion } from '@/lib/algorithms/regionDetection';

export interface Label {
  id: string;
  text: string;
  position: Point;
  targetPoint: Point;
  region: ColorRegion;
  priority: number;
  bounds: Rectangle;
  leaderLine: Point[];
  color: string;
  fontSize: number;
}

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LabelPlacementOptions {
  canvasWidth: number;
  canvasHeight: number;
  margin: number;                    // Margin from canvas edges
  minDistance: number;               // Minimum distance between labels
  maxLeaderLength: number;           // Maximum leader line length
  preferredPositions: ('top' | 'right' | 'bottom' | 'left')[];  // Preferred label positions
  fontSize: number;                  // Base font size
  labelPadding: number;              // Padding around label text
  leaderLineStyle: 'straight' | 'curved' | 'segmented';
  avoidRegions: boolean;             // Avoid placing labels over colored regions
}

export const DEFAULT_LABEL_OPTIONS: LabelPlacementOptions = {
  canvasWidth: 800,
  canvasHeight: 600,
  margin: 40,
  minDistance: 20,
  maxLeaderLength: 150,
  preferredPositions: ['right', 'top', 'bottom', 'left'],
  fontSize: 12,
  labelPadding: 8,
  leaderLineStyle: 'segmented',
  avoidRegions: true
};

/**
 * Calculate text dimensions (approximate)
 */
function calculateTextDimensions(text: string, fontSize: number): { width: number; height: number } {
  // Approximate character width based on font size
  const avgCharWidth = fontSize * 0.6;
  const width = text.length * avgCharWidth;
  const height = fontSize * 1.2;
  
  return { width, height };
}

/**
 * Check if two rectangles overlap
 */
function rectanglesOverlap(rect1: Rectangle, rect2: Rectangle): boolean {
  return !(rect1.x + rect1.width < rect2.x || 
           rect2.x + rect2.width < rect1.x || 
           rect1.y + rect1.height < rect2.y || 
           rect2.y + rect2.height < rect1.y);
}

/**
 * Check if a point is inside a rectangle
 */
function pointInRectangle(point: Point, rect: Rectangle): boolean {
  return point.x >= rect.x && 
         point.x <= rect.x + rect.width && 
         point.y >= rect.y && 
         point.y <= rect.y + rect.height;
}

/**
 * Check if a point is inside any of the regions
 */
function pointInRegions(point: Point, regions: ColorRegion[]): boolean {
  for (const region of regions) {
    if (pointInPolygon(point, region.boundary)) {
      return true;
    }
  }
  return false;
}

/**
 * Point-in-polygon test using ray casting algorithm
 */
function pointInPolygon(point: Point, polygon: Point[]): boolean {
  const { x, y } = point;
  let inside = false;
  
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  
  return inside;
}

/**
 * Calculate distance between two points
 */
function distance(p1: Point, p2: Point): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Generate candidate positions around a target point
 */
function generateCandidatePositions(
  targetPoint: Point,
  textDimensions: { width: number; height: number },
  options: LabelPlacementOptions
): Point[] {
  const candidates: Point[] = [];
  const { width, height } = textDimensions;
  const distances = [50, 80, 120, options.maxLeaderLength]; // Multiple distance rings
  
  for (const dist of distances) {
    if (dist > options.maxLeaderLength) break;
    
    // Generate positions in preferred order
    for (const position of options.preferredPositions) {
      let candidate: Point;
      
      switch (position) {
        case 'right':
          candidate = { x: targetPoint.x + dist, y: targetPoint.y - height / 2 };
          break;
        case 'left':
          candidate = { x: targetPoint.x - dist - width, y: targetPoint.y - height / 2 };
          break;
        case 'top':
          candidate = { x: targetPoint.x - width / 2, y: targetPoint.y - dist - height };
          break;
        case 'bottom':
          candidate = { x: targetPoint.x - width / 2, y: targetPoint.y + dist };
          break;
      }
      
      // Check if candidate is within canvas bounds
      if (candidate.x >= options.margin && 
          candidate.x + width <= options.canvasWidth - options.margin &&
          candidate.y >= options.margin && 
          candidate.y + height <= options.canvasHeight - options.margin) {
        candidates.push(candidate);
      }
    }
    
    // Add radial positions
    const numRadialPositions = 16;
    for (let i = 0; i < numRadialPositions; i++) {
      const angle = (i / numRadialPositions) * 2 * Math.PI;
      const candidate = {
        x: targetPoint.x + dist * Math.cos(angle) - width / 2,
        y: targetPoint.y + dist * Math.sin(angle) - height / 2
      };
      
      if (candidate.x >= options.margin && 
          candidate.x + width <= options.canvasWidth - options.margin &&
          candidate.y >= options.margin && 
          candidate.y + height <= options.canvasHeight - options.margin) {
        candidates.push(candidate);
      }
    }
  }
  
  return candidates;
}

/**
 * Score a label position based on various criteria
 */
function scoreLabelPosition(
  position: Point,
  targetPoint: Point,
  textDimensions: { width: number; height: number },
  existingLabels: Label[],
  regions: ColorRegion[],
  options: LabelPlacementOptions
): number {
  let score = 1000; // Start with high score
  
  const labelRect: Rectangle = {
    x: position.x,
    y: position.y,
    width: textDimensions.width + options.labelPadding * 2,
    height: textDimensions.height + options.labelPadding * 2
  };
  
  // Penalize distance from target
  const leaderLength = distance(position, targetPoint);
  score -= leaderLength * 2;
  
  // Penalize if leader line is too long
  if (leaderLength > options.maxLeaderLength) {
    score -= (leaderLength - options.maxLeaderLength) * 10;
  }
  
  // Penalize overlaps with existing labels
  for (const existingLabel of existingLabels) {
    if (rectanglesOverlap(labelRect, existingLabel.bounds)) {
      score -= 500; // Heavy penalty for overlaps
    }
    
    // Penalize proximity to other labels
    const labelDistance = distance(position, existingLabel.position);
    if (labelDistance < options.minDistance) {
      score -= (options.minDistance - labelDistance) * 10;
    }
  }
  
  // Penalize if label overlaps with regions (when avoidRegions is true)
  if (options.avoidRegions) {
    const labelCenter = {
      x: position.x + textDimensions.width / 2,
      y: position.y + textDimensions.height / 2
    };
    
    if (pointInRegions(labelCenter, regions)) {
      score -= 300;
    }
  }
  
  // Penalize positions near canvas edges
  const edgeDistance = Math.min(
    position.x - options.margin,
    position.y - options.margin,
    options.canvasWidth - options.margin - (position.x + textDimensions.width),
    options.canvasHeight - options.margin - (position.y + textDimensions.height)
  );
  
  if (edgeDistance < 20) {
    score -= (20 - edgeDistance) * 5;
  }
  
  // Bonus for preferred positions
  const centerX = options.canvasWidth / 2;
  const centerY = options.canvasHeight / 2;
  
  if (position.x > targetPoint.x && targetPoint.x < centerX) score += 50; // Right side for left regions
  if (position.x < targetPoint.x && targetPoint.x > centerX) score += 50; // Left side for right regions
  if (position.y < targetPoint.y) score += 25; // Prefer labels above regions
  
  return score;
}

/**
 * Generate leader line points
 */
function generateLeaderLine(
  labelPosition: Point,
  targetPoint: Point,
  textDimensions: { width: number; height: number },
  style: 'straight' | 'curved' | 'segmented'
): Point[] {
  const labelCenter = {
    x: labelPosition.x + textDimensions.width / 2,
    y: labelPosition.y + textDimensions.height / 2
  };
  
  // Find closest point on label rectangle to target
  const labelRect = {
    x: labelPosition.x,
    y: labelPosition.y,
    width: textDimensions.width,
    height: textDimensions.height
  };
  
  const labelEdgePoint = findClosestPointOnRectangle(targetPoint, labelRect);
  
  switch (style) {
    case 'straight':
      return [labelEdgePoint, targetPoint];
      
    case 'segmented':
      // Create L-shaped line
      const midPoint = {
        x: labelEdgePoint.x,
        y: targetPoint.y
      };
      return [labelEdgePoint, midPoint, targetPoint];
      
    case 'curved':
      // Generate curve points (simplified bezier)
      const controlPoint = {
        x: (labelEdgePoint.x + targetPoint.x) / 2,
        y: (labelEdgePoint.y + targetPoint.y) / 2
      };
      
      const curvePoints: Point[] = [];
      for (let t = 0; t <= 1; t += 0.1) {
        const x = (1 - t) * (1 - t) * labelEdgePoint.x + 
                 2 * (1 - t) * t * controlPoint.x + 
                 t * t * targetPoint.x;
        const y = (1 - t) * (1 - t) * labelEdgePoint.y + 
                 2 * (1 - t) * t * controlPoint.y + 
                 t * t * targetPoint.y;
        curvePoints.push({ x, y });
      }
      return curvePoints;
      
    default:
      return [labelEdgePoint, targetPoint];
  }
}

/**
 * Find closest point on rectangle edge to target point
 */
function findClosestPointOnRectangle(target: Point, rect: Rectangle): Point {
  const { x, y, width, height } = rect;
  
  // Clamp target point to rectangle bounds
  const clampedX = Math.max(x, Math.min(target.x, x + width));
  const clampedY = Math.max(y, Math.min(target.y, y + height));
  
  // If point is inside rectangle, find closest edge
  if (target.x >= x && target.x <= x + width && target.y >= y && target.y <= y + height) {
    const distances = [
      { point: { x: clampedX, y: y }, dist: target.y - y },           // Top edge
      { point: { x: x + width, y: clampedY }, dist: (x + width) - target.x }, // Right edge
      { point: { x: clampedX, y: y + height }, dist: (y + height) - target.y }, // Bottom edge
      { point: { x: x, y: clampedY }, dist: target.x - x }            // Left edge
    ];
    
    const closest = distances.reduce((min, curr) => curr.dist < min.dist ? curr : min);
    return closest.point;
  }
  
  return { x: clampedX, y: clampedY };
}

/**
 * Create labels for regions with intelligent placement
 */
export function createLabelsForRegions(
  regions: ColorRegion[],
  pencilMatches: Array<{ region: ColorRegion; pencilName: string; pencilNumber: string; color: string }>,
  options: LabelPlacementOptions = DEFAULT_LABEL_OPTIONS
): Label[] {
  const labels: Label[] = [];
  
  // Sort regions by area (largest first) to prioritize important regions
  const sortedMatches = pencilMatches
    .sort((a, b) => b.region.area - a.region.area)
    .slice(0, 12); // Limit to prevent overcrowding
  
  for (let i = 0; i < sortedMatches.length; i++) {
    const match = sortedMatches[i];
    const { region, pencilName, pencilNumber, color } = match;
    
    const labelText = `${pencilNumber} ${pencilName}`;
    const textDimensions = calculateTextDimensions(labelText, options.fontSize);
    
    // Generate candidate positions
    const candidates = generateCandidatePositions(region.centroid, textDimensions, options);
    
    // Score each candidate position
    let bestPosition: Point | null = null;
    let bestScore = -Infinity;
    
    for (const candidate of candidates) {
      const score = scoreLabelPosition(
        candidate,
        region.centroid,
        textDimensions,
        labels,
        regions,
        options
      );
      
      if (score > bestScore) {
        bestScore = score;
        bestPosition = candidate;
      }
    }
    
    // If no good position found, use fallback position
    if (!bestPosition || bestScore < 0) {
      bestPosition = {
        x: options.margin + (i % 2) * (options.canvasWidth / 2 - options.margin - textDimensions.width),
        y: options.canvasHeight - options.margin - (Math.floor(i / 2) + 1) * (textDimensions.height + 10)
      };
    }
    
    // Generate leader line
    const leaderLine = generateLeaderLine(
      bestPosition,
      region.centroid,
      textDimensions,
      options.leaderLineStyle
    );
    
    // Create label bounds
    const bounds: Rectangle = {
      x: bestPosition.x - options.labelPadding,
      y: bestPosition.y - options.labelPadding,
      width: textDimensions.width + options.labelPadding * 2,
      height: textDimensions.height + options.labelPadding * 2
    };
    
    labels.push({
      id: `label-${region.id}`,
      text: labelText,
      position: bestPosition,
      targetPoint: region.centroid,
      region,
      priority: region.area,
      bounds,
      leaderLine,
      color,
      fontSize: options.fontSize
    });
  }
  
  return labels;
}

/**
 * Optimize label layout using force-directed algorithm
 */
export function optimizeLabelLayout(
  labels: Label[],
  options: LabelPlacementOptions,
  iterations: number = 50
): Label[] {
  const optimizedLabels = labels.map(label => ({ ...label }));
  
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < optimizedLabels.length; i++) {
      const label = optimizedLabels[i];
      let forceX = 0;
      let forceY = 0;
      
      // Repulsion from other labels
      for (let j = 0; j < optimizedLabels.length; j++) {
        if (i === j) continue;
        
        const other = optimizedLabels[j];
        const dx = label.position.x - other.position.x;
        const dy = label.position.y - other.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < options.minDistance) {
          const force = (options.minDistance - dist) / options.minDistance;
          forceX += (dx / dist) * force * 10;
          forceY += (dy / dist) * force * 10;
        }
      }
      
      // Attraction to target point (weak)
      const targetDx = label.targetPoint.x - label.position.x;
      const targetDy = label.targetPoint.y - label.position.y;
      const targetDist = Math.sqrt(targetDx * targetDx + targetDy * targetDy);
      
      if (targetDist > options.maxLeaderLength) {
        forceX += (targetDx / targetDist) * 2;
        forceY += (targetDy / targetDist) * 2;
      }
      
      // Apply forces with damping
      const damping = 0.1;
      const newX = label.position.x + forceX * damping;
      const newY = label.position.y + forceY * damping;
      
      // Keep within bounds
      const textDimensions = calculateTextDimensions(label.text, label.fontSize);
      const boundedX = Math.max(options.margin, Math.min(newX, options.canvasWidth - options.margin - textDimensions.width));
      const boundedY = Math.max(options.margin, Math.min(newY, options.canvasHeight - options.margin - textDimensions.height));
      
      label.position = { x: boundedX, y: boundedY };
      
      // Update bounds
      label.bounds = {
        x: boundedX - options.labelPadding,
        y: boundedY - options.labelPadding,
        width: textDimensions.width + options.labelPadding * 2,
        height: textDimensions.height + options.labelPadding * 2
      };
      
      // Update leader line
      label.leaderLine = generateLeaderLine(
        label.position,
        label.targetPoint,
        textDimensions,
        options.leaderLineStyle
      );
    }
  }
  
  return optimizedLabels;
}

/**
 * Create label placement options with validation
 */
export function createLabelPlacementOptions(
  overrides: Partial<LabelPlacementOptions> = {}
): LabelPlacementOptions {
  const options = { ...DEFAULT_LABEL_OPTIONS, ...overrides };
  
  // Validate options
  options.margin = Math.max(20, options.margin);
  options.minDistance = Math.max(10, options.minDistance);
  options.maxLeaderLength = Math.max(50, options.maxLeaderLength);
  options.fontSize = Math.max(8, Math.min(24, options.fontSize));
  options.labelPadding = Math.max(4, options.labelPadding);
  
  return options;
}