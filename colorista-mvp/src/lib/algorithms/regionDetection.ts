/**
 * Region Detection and Segmentation for Guided Coloring Sheets
 * Uses k-means clustering to identify distinct color regions
 */

export interface Point {
  x: number;
  y: number;
}

export interface Color {
  r: number;
  g: number;
  b: number;
}

export interface ColorRegion {
  id: string;
  color: Color;
  centroid: Point;
  boundary: Point[];
  pixels: Point[];
  area: number;
  averageColor: Color;
  dominantColor: Color;
}

export interface RegionDetectionOptions {
  numClusters: number;        // Number of color clusters (3-15)
  minRegionSize: number;      // Minimum pixels for a valid region
  boundarySimplification: number;  // Douglas-Peucker tolerance for boundary simplification
  colorSimilarityThreshold: number; // Threshold for merging similar colors (0-100)
}

export const DEFAULT_OPTIONS: RegionDetectionOptions = {
  numClusters: 8,
  minRegionSize: 100,
  boundarySimplification: 2.0,
  colorSimilarityThreshold: 15
};

/**
 * K-means clustering for color segmentation
 */
class KMeansClusterer {
  private centroids: Color[] = [];
  private assignments: number[] = [];

  constructor(private numClusters: number) {}

  /**
   * Initialize centroids using k-means++ algorithm for better initial placement
   */
  private initializeCentroids(pixels: Color[]): void {
    this.centroids = [];
    
    // Choose first centroid randomly
    const firstIndex = Math.floor(Math.random() * pixels.length);
    this.centroids.push({ ...pixels[firstIndex] });

    // Choose remaining centroids using k-means++ (weighted by distance)
    for (let i = 1; i < this.numClusters; i++) {
      const distances: number[] = [];
      let totalDistance = 0;

      // Calculate distances to nearest existing centroid
      for (const pixel of pixels) {
        let minDistance = Infinity;
        for (const centroid of this.centroids) {
          const distance = this.colorDistance(pixel, centroid);
          minDistance = Math.min(minDistance, distance);
        }
        distances.push(minDistance * minDistance); // Square for weighting
        totalDistance += minDistance * minDistance;
      }

      // Choose next centroid with probability proportional to squared distance
      const threshold = Math.random() * totalDistance;
      let cumulativeDistance = 0;
      
      for (let j = 0; j < pixels.length; j++) {
        cumulativeDistance += distances[j];
        if (cumulativeDistance >= threshold) {
          this.centroids.push({ ...pixels[j] });
          break;
        }
      }
    }
  }

  /**
   * Calculate Euclidean distance between two colors in RGB space
   */
  private colorDistance(color1: Color, color2: Color): number {
    const dr = color1.r - color2.r;
    const dg = color1.g - color2.g;
    const db = color1.b - color2.b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  /**
   * Assign each pixel to the nearest centroid
   */
  private assignPixelsToClusters(pixels: Color[]): boolean {
    const newAssignments = new Array(pixels.length);
    let changed = false;

    for (let i = 0; i < pixels.length; i++) {
      let minDistance = Infinity;
      let bestCluster = 0;

      for (let j = 0; j < this.centroids.length; j++) {
        const distance = this.colorDistance(pixels[i], this.centroids[j]);
        if (distance < minDistance) {
          minDistance = distance;
          bestCluster = j;
        }
      }

      if (this.assignments[i] !== bestCluster) {
        changed = true;
      }
      newAssignments[i] = bestCluster;
    }

    this.assignments = newAssignments;
    return changed;
  }

  /**
   * Update centroids based on current assignments
   */
  private updateCentroids(pixels: Color[]): void {
    const clusterSums = Array(this.numClusters).fill(null).map(() => ({ r: 0, g: 0, b: 0, count: 0 }));

    // Sum colors for each cluster
    for (let i = 0; i < pixels.length; i++) {
      const cluster = this.assignments[i];
      clusterSums[cluster].r += pixels[i].r;
      clusterSums[cluster].g += pixels[i].g;
      clusterSums[cluster].b += pixels[i].b;
      clusterSums[cluster].count++;
    }

    // Update centroids to cluster averages
    for (let i = 0; i < this.numClusters; i++) {
      if (clusterSums[i].count > 0) {
        this.centroids[i] = {
          r: Math.round(clusterSums[i].r / clusterSums[i].count),
          g: Math.round(clusterSums[i].g / clusterSums[i].count),
          b: Math.round(clusterSums[i].b / clusterSums[i].count)
        };
      }
    }
  }

  /**
   * Run k-means clustering algorithm
   */
  cluster(pixels: Color[], maxIterations: number = 50): { centroids: Color[], assignments: number[] } {
    this.initializeCentroids(pixels);
    this.assignments = new Array(pixels.length).fill(0);

    for (let iteration = 0; iteration < maxIterations; iteration++) {
      const changed = this.assignPixelsToClusters(pixels);
      if (!changed) break; // Convergence reached
      this.updateCentroids(pixels);
    }

    return {
      centroids: [...this.centroids],
      assignments: [...this.assignments]
    };
  }
}

/**
 * Extract pixels from ImageData
 */
function extractPixels(imageData: ImageData): { pixels: Color[], coordinates: Point[] } {
  const { data, width, height } = imageData;
  const pixels: Color[] = [];
  const coordinates: Point[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      pixels.push({
        r: data[index],
        g: data[index + 1],
        b: data[index + 2]
      });
      coordinates.push({ x, y });
    }
  }

  return { pixels, coordinates };
}

/**
 * Create regions from cluster assignments
 */
function createRegions(
  pixels: Color[],
  coordinates: Point[],
  assignments: number[],
  centroids: Color[],
  width: number,
  height: number,
  options: RegionDetectionOptions
): ColorRegion[] {
  const regionPixels: Map<number, Point[]> = new Map();
  const regionColors: Map<number, Color[]> = new Map();

  // Group pixels by cluster
  for (let i = 0; i < assignments.length; i++) {
    const cluster = assignments[i];
    
    if (!regionPixels.has(cluster)) {
      regionPixels.set(cluster, []);
      regionColors.set(cluster, []);
    }
    
    regionPixels.get(cluster)!.push(coordinates[i]);
    regionColors.get(cluster)!.push(pixels[i]);
  }

  const regions: ColorRegion[] = [];

  // Process each cluster into a region
  for (const [clusterId, clusterPixels] of regionPixels.entries()) {
    if (clusterPixels.length < options.minRegionSize) continue;

    const clusterColors = regionColors.get(clusterId)!;
    
    // Calculate average color
    const avgColor = calculateAverageColor(clusterColors);
    
    // Calculate centroid position
    const centroid = calculateCentroid(clusterPixels);
    
    // Extract boundary
    const boundary = extractBoundary(clusterPixels, width, height);
    
    // Simplify boundary
    const simplifiedBoundary = simplifyBoundary(boundary, options.boundarySimplification);

    regions.push({
      id: `region-${clusterId}`,
      color: centroids[clusterId],
      centroid,
      boundary: simplifiedBoundary,
      pixels: clusterPixels,
      area: clusterPixels.length,
      averageColor: avgColor,
      dominantColor: centroids[clusterId]
    });
  }

  return regions.sort((a, b) => b.area - a.area); // Sort by area (largest first)
}

/**
 * Calculate average color from array of colors
 */
function calculateAverageColor(colors: Color[]): Color {
  const sum = colors.reduce(
    (acc, color) => ({
      r: acc.r + color.r,
      g: acc.g + color.g,
      b: acc.b + color.b
    }),
    { r: 0, g: 0, b: 0 }
  );

  return {
    r: Math.round(sum.r / colors.length),
    g: Math.round(sum.g / colors.length),
    b: Math.round(sum.b / colors.length)
  };
}

/**
 * Calculate centroid position of pixels
 */
function calculateCentroid(pixels: Point[]): Point {
  const sum = pixels.reduce(
    (acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }),
    { x: 0, y: 0 }
  );

  return {
    x: Math.round(sum.x / pixels.length),
    y: Math.round(sum.y / pixels.length)
  };
}

/**
 * Extract boundary pixels using Moore neighborhood tracing
 */
function extractBoundary(pixels: Point[], width: number, height: number): Point[] {
  // Create pixel map for fast lookup
  const pixelMap = new Set(pixels.map(p => `${p.x},${p.y}`));
  
  // Find boundary pixels (pixels with at least one non-region neighbor)
  const boundaryPixels: Point[] = [];
  
  for (const pixel of pixels) {
    let isBoundary = false;
    
    // Check 8-connected neighbors
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        
        const nx = pixel.x + dx;
        const ny = pixel.y + dy;
        
        if (nx < 0 || nx >= width || ny < 0 || ny >= height || 
            !pixelMap.has(`${nx},${ny}`)) {
          isBoundary = true;
          break;
        }
      }
      if (isBoundary) break;
    }
    
    if (isBoundary) {
      boundaryPixels.push(pixel);
    }
  }

  // If no boundary found, return convex hull of all pixels
  if (boundaryPixels.length === 0) {
    return convexHull(pixels);
  }

  // Sort boundary pixels to form a proper boundary polygon
  return traceBoundary(boundaryPixels);
}

/**
 * Trace boundary pixels into a proper polygon using gift wrapping
 */
function traceBoundary(boundaryPixels: Point[]): Point[] {
  if (boundaryPixels.length < 3) return boundaryPixels;

  // Find leftmost point
  let leftmost = boundaryPixels[0];
  for (const point of boundaryPixels) {
    if (point.x < leftmost.x || (point.x === leftmost.x && point.y < leftmost.y)) {
      leftmost = point;
    }
  }

  const hull: Point[] = [];
  let current = leftmost;
  
  do {
    hull.push(current);
    let next = boundaryPixels[0];
    
    for (const point of boundaryPixels) {
      if (point === current) continue;
      
      const cross = crossProduct(current, next, point);
      if (next === current || cross > 0 || (cross === 0 && distance(current, point) > distance(current, next))) {
        next = point;
      }
    }
    
    current = next;
  } while (current !== leftmost && hull.length < boundaryPixels.length);

  return hull;
}

/**
 * Calculate convex hull using gift wrapping algorithm
 */
function convexHull(points: Point[]): Point[] {
  if (points.length < 3) return points;

  // Find leftmost point
  let leftmost = points[0];
  for (const point of points) {
    if (point.x < leftmost.x || (point.x === leftmost.x && point.y < leftmost.y)) {
      leftmost = point;
    }
  }

  const hull: Point[] = [];
  let current = leftmost;
  
  do {
    hull.push(current);
    let next = points[0];
    
    for (const point of points) {
      if (point === current) continue;
      
      const cross = crossProduct(current, next, point);
      if (next === current || cross > 0 || (cross === 0 && distance(current, point) > distance(current, next))) {
        next = point;
      }
    }
    
    current = next;
  } while (current !== leftmost && hull.length < points.length);

  return hull;
}

/**
 * Calculate cross product for orientation test
 */
function crossProduct(o: Point, a: Point, b: Point): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * Calculate distance between two points
 */
function distance(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Simplify boundary using Douglas-Peucker algorithm
 */
function simplifyBoundary(boundary: Point[], tolerance: number): Point[] {
  if (boundary.length <= 2) return boundary;
  
  return douglasPeucker(boundary, tolerance);
}

/**
 * Douglas-Peucker line simplification algorithm
 */
function douglasPeucker(points: Point[], tolerance: number): Point[] {
  if (points.length <= 2) return points;

  // Find point with maximum distance from line between first and last
  let maxDistance = 0;
  let maxIndex = 0;
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const dist = pointToLineDistance(points[i], firstPoint, lastPoint);
    if (dist > maxDistance) {
      maxDistance = dist;
      maxIndex = i;
    }
  }

  // If max distance is greater than tolerance, recursively simplify
  if (maxDistance > tolerance) {
    const leftSegment = douglasPeucker(points.slice(0, maxIndex + 1), tolerance);
    const rightSegment = douglasPeucker(points.slice(maxIndex), tolerance);
    
    return [...leftSegment.slice(0, -1), ...rightSegment];
  } else {
    return [firstPoint, lastPoint];
  }
}

/**
 * Calculate perpendicular distance from point to line
 */
function pointToLineDistance(point: Point, lineStart: Point, lineEnd: Point): number {
  const A = point.x - lineStart.x;
  const B = point.y - lineStart.y;
  const C = lineEnd.x - lineStart.x;
  const D = lineEnd.y - lineStart.y;

  const dot = A * C + B * D;
  const lenSq = C * C + D * D;

  if (lenSq === 0) return Math.sqrt(A * A + B * B);

  const param = dot / lenSq;
  let closestPoint: Point;

  if (param < 0) {
    closestPoint = lineStart;
  } else if (param > 1) {
    closestPoint = lineEnd;
  } else {
    closestPoint = {
      x: lineStart.x + param * C,
      y: lineStart.y + param * D
    };
  }

  const dx = point.x - closestPoint.x;
  const dy = point.y - closestPoint.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Merge similar color regions based on color similarity
 */
function mergeSimilarRegions(regions: ColorRegion[], threshold: number): ColorRegion[] {
  const merged: ColorRegion[] = [];
  const used = new Set<string>();

  for (const region of regions) {
    if (used.has(region.id)) continue;

    const similarRegions = [region];
    used.add(region.id);

    // Find similar regions
    for (const otherRegion of regions) {
      if (used.has(otherRegion.id)) continue;

      const colorDist = Math.sqrt(
        Math.pow(region.dominantColor.r - otherRegion.dominantColor.r, 2) +
        Math.pow(region.dominantColor.g - otherRegion.dominantColor.g, 2) +
        Math.pow(region.dominantColor.b - otherRegion.dominantColor.b, 2)
      );

      if (colorDist <= threshold) {
        similarRegions.push(otherRegion);
        used.add(otherRegion.id);
      }
    }

    // Merge similar regions
    if (similarRegions.length === 1) {
      merged.push(region);
    } else {
      // Create merged region
      const allPixels = similarRegions.flatMap(r => r.pixels);
      const allColors = similarRegions.flatMap(r => Array(r.area).fill(r.dominantColor));
      
      merged.push({
        id: `merged-${merged.length}`,
        color: calculateAverageColor(allColors),
        centroid: calculateCentroid(allPixels),
        boundary: convexHull(allPixels), // Use convex hull for merged regions
        pixels: allPixels,
        area: allPixels.length,
        averageColor: calculateAverageColor(allColors),
        dominantColor: similarRegions[0].dominantColor // Use largest region's color
      });
    }
  }

  return merged.sort((a, b) => b.area - a.area);
}

/**
 * Main function to detect color regions in an image
 */
export function detectColorRegions(
  imageData: ImageData,
  options: RegionDetectionOptions = DEFAULT_OPTIONS
): ColorRegion[] {
  const { pixels, coordinates } = extractPixels(imageData);
  
  // Run k-means clustering
  const clusterer = new KMeansClusterer(options.numClusters);
  const { centroids, assignments } = clusterer.cluster(pixels);
  
  // Create regions from clusters
  let regions = createRegions(
    pixels,
    coordinates,
    assignments,
    centroids,
    imageData.width,
    imageData.height,
    options
  );

  // Merge similar regions if threshold is set
  if (options.colorSimilarityThreshold > 0) {
    regions = mergeSimilarRegions(regions, options.colorSimilarityThreshold);
  }

  return regions;
}

/**
 * Create region detection options with validation
 */
export function createRegionDetectionOptions(
  overrides: Partial<RegionDetectionOptions> = {}
): RegionDetectionOptions {
  const options = { ...DEFAULT_OPTIONS, ...overrides };
  
  // Validate options
  options.numClusters = Math.max(3, Math.min(15, options.numClusters));
  options.minRegionSize = Math.max(50, options.minRegionSize);
  options.boundarySimplification = Math.max(0.5, options.boundarySimplification);
  options.colorSimilarityThreshold = Math.max(0, Math.min(100, options.colorSimilarityThreshold));
  
  return options;
}