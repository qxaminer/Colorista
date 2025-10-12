/**
 * Edge Detection Algorithms for Line Art Extraction
 * Implements Canny edge detection and various preprocessing filters
 */

export interface EdgeDetectionOptions {
  threshold1: number;    // Lower threshold for edge linking (0-255)
  threshold2: number;    // Upper threshold for edge detection (0-255)
  sigma: number;         // Gaussian blur sigma for noise reduction
  kernelSize: number;    // Gaussian kernel size (odd number)
  detail: 'low' | 'medium' | 'high';  // Preset configurations
  quality: 'draft' | 'good' | 'best'; // Quality presets
  useBilateralFilter: boolean;  // Use bilateral filtering for edge preservation
  bilateralSigmaColor: number;  // Bilateral filter color sigma
  bilateralSigmaSpace: number;  // Bilateral filter space sigma
  lineSmoothing: boolean;       // Apply line smoothing post-processing
  vectorOutput: boolean;        // Generate SVG vector output
}

export interface ProcessingResult {
  canvas: HTMLCanvasElement;
  imageData: ImageData;
  width: number;
  height: number;
  svgData?: string;  // SVG vector data if vectorOutput is enabled
}

export interface Point {
  x: number;
  y: number;
}

export interface LineSegment {
  start: Point;
  end: Point;
  thickness: number;
}

/**
 * Quality preset configurations
 */
export const QUALITY_PRESETS: Record<string, Partial<EdgeDetectionOptions>> = {
  draft: {
    quality: 'draft',
    useBilateralFilter: false,
    bilateralSigmaColor: 75,
    bilateralSigmaSpace: 75,
    lineSmoothing: false,
    vectorOutput: false
  },
  good: {
    quality: 'good',
    useBilateralFilter: true,
    bilateralSigmaColor: 50,
    bilateralSigmaSpace: 50,
    lineSmoothing: true,
    vectorOutput: false
  },
  best: {
    quality: 'best',
    useBilateralFilter: true,
    bilateralSigmaColor: 25,
    bilateralSigmaSpace: 25,
    lineSmoothing: true,
    vectorOutput: true
  }
};

/**
 * Detail preset configurations
 */
export const DETAIL_PRESETS: Record<string, EdgeDetectionOptions> = {
  low: {
    threshold1: 50,
    threshold2: 150,
    sigma: 2.0,
    kernelSize: 5,
    detail: 'low',
    quality: 'good',
    useBilateralFilter: true,
    bilateralSigmaColor: 50,
    bilateralSigmaSpace: 50,
    lineSmoothing: true,
    vectorOutput: false
  },
  medium: {
    threshold1: 30,
    threshold2: 100,
    sigma: 1.5,
    kernelSize: 5,
    detail: 'medium',
    quality: 'good',
    useBilateralFilter: true,
    bilateralSigmaColor: 50,
    bilateralSigmaSpace: 50,
    lineSmoothing: true,
    vectorOutput: false
  },
  high: {
    threshold1: 20,
    threshold2: 80,
    sigma: 1.0,
    kernelSize: 3,
    detail: 'high',
    quality: 'best',
    useBilateralFilter: true,
    bilateralSigmaColor: 25,
    bilateralSigmaSpace: 25,
    lineSmoothing: true,
    vectorOutput: true
  }
};

/**
 * Convert image to grayscale
 */
function toGrayscale(imageData: ImageData): ImageData {
  const data = imageData.data;
  const grayscale = new ImageData(imageData.width, imageData.height);
  
  for (let i = 0; i < data.length; i += 4) {
    // Use luminance formula for better grayscale conversion
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    grayscale.data[i] = gray;     // R
    grayscale.data[i + 1] = gray; // G
    grayscale.data[i + 2] = gray; // B
    grayscale.data[i + 3] = data[i + 3]; // A
  }
  
  return grayscale;
}

/**
 * Generate Gaussian kernel for blur operation
 */
function generateGaussianKernel(size: number, sigma: number): number[] {
  const kernel: number[] = [];
  const center = Math.floor(size / 2);
  let sum = 0;
  
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const x = i - center;
      const y = j - center;
      const value = Math.exp(-(x * x + y * y) / (2 * sigma * sigma));
      kernel.push(value);
      sum += value;
    }
  }
  
  // Normalize kernel
  return kernel.map(value => value / sum);
}

/**
 * Apply Gaussian blur to reduce noise
 */
function gaussianBlur(imageData: ImageData, kernelSize: number, sigma: number): ImageData {
  const { width, height, data } = imageData;
  const result = new ImageData(width, height);
  const kernel = generateGaussianKernel(kernelSize, sigma);
  const offset = Math.floor(kernelSize / 2);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      
      for (let ky = 0; ky < kernelSize; ky++) {
        for (let kx = 0; kx < kernelSize; kx++) {
          const py = Math.min(Math.max(y + ky - offset, 0), height - 1);
          const px = Math.min(Math.max(x + kx - offset, 0), width - 1);
          const pixelIndex = (py * width + px) * 4;
          const kernelValue = kernel[ky * kernelSize + kx];
          
          r += data[pixelIndex] * kernelValue;
          g += data[pixelIndex + 1] * kernelValue;
          b += data[pixelIndex + 2] * kernelValue;
          a += data[pixelIndex + 3] * kernelValue;
        }
      }
      
      const resultIndex = (y * width + x) * 4;
      result.data[resultIndex] = Math.round(r);
      result.data[resultIndex + 1] = Math.round(g);
      result.data[resultIndex + 2] = Math.round(b);
      result.data[resultIndex + 3] = Math.round(a);
    }
  }
  
  return result;
}

/**
 * Apply bilateral filter for edge-preserving noise reduction
 * Preserves edges while smoothing uniform areas
 */
function bilateralFilter(
  imageData: ImageData, 
  sigmaColor: number, 
  sigmaSpace: number, 
  kernelSize: number = 5
): ImageData {
  const { width, height, data } = imageData;
  const result = new ImageData(width, height);
  const offset = Math.floor(kernelSize / 2);
  
  // Precompute spatial weights
  const spatialWeights: number[] = [];
  for (let dy = -offset; dy <= offset; dy++) {
    for (let dx = -offset; dx <= offset; dx++) {
      const spatialDist = Math.sqrt(dx * dx + dy * dy);
      spatialWeights.push(Math.exp(-(spatialDist * spatialDist) / (2 * sigmaSpace * sigmaSpace)));
    }
  }
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const centerIndex = (y * width + x) * 4;
      const centerR = data[centerIndex];
      const centerG = data[centerIndex + 1];
      const centerB = data[centerIndex + 2];
      
      let sumR = 0, sumG = 0, sumB = 0, sumWeight = 0;
      let weightIndex = 0;
      
      for (let dy = -offset; dy <= offset; dy++) {
        for (let dx = -offset; dx <= offset; dx++) {
          const ny = Math.min(Math.max(y + dy, 0), height - 1);
          const nx = Math.min(Math.max(x + dx, 0), width - 1);
          const neighborIndex = (ny * width + nx) * 4;
          
          const neighborR = data[neighborIndex];
          const neighborG = data[neighborIndex + 1];
          const neighborB = data[neighborIndex + 2];
          
          // Calculate color distance
          const colorDist = Math.sqrt(
            Math.pow(centerR - neighborR, 2) +
            Math.pow(centerG - neighborG, 2) +
            Math.pow(centerB - neighborB, 2)
          );
          
          // Calculate bilateral weight
          const colorWeight = Math.exp(-(colorDist * colorDist) / (2 * sigmaColor * sigmaColor));
          const spatialWeight = spatialWeights[weightIndex];
          const bilateralWeight = colorWeight * spatialWeight;
          
          sumR += neighborR * bilateralWeight;
          sumG += neighborG * bilateralWeight;
          sumB += neighborB * bilateralWeight;
          sumWeight += bilateralWeight;
          
          weightIndex++;
        }
      }
      
      result.data[centerIndex] = Math.round(sumR / sumWeight);
      result.data[centerIndex + 1] = Math.round(sumG / sumWeight);
      result.data[centerIndex + 2] = Math.round(sumB / sumWeight);
      result.data[centerIndex + 3] = data[centerIndex + 3]; // Preserve alpha
    }
  }
  
  return result;
}

/**
 * Calculate gradients using Sobel operators
 */
function calculateGradients(imageData: ImageData): { magnitude: number[], direction: number[] } {
  const { width, height, data } = imageData;
  const magnitude: number[] = [];
  const direction: number[] = [];
  
  // Sobel operators
  const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let gx = 0, gy = 0;
      
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const pixelIndex = ((y + ky) * width + (x + kx)) * 4;
          const intensity = data[pixelIndex]; // Use red channel (grayscale)
          const kernelIndex = (ky + 1) * 3 + (kx + 1);
          
          gx += intensity * sobelX[kernelIndex];
          gy += intensity * sobelY[kernelIndex];
        }
      }
      
      const mag = Math.sqrt(gx * gx + gy * gy);
      const dir = Math.atan2(gy, gx);
      
      magnitude.push(mag);
      direction.push(dir);
    }
  }
  
  return { magnitude, direction };
}

/**
 * Non-maximum suppression to thin edges
 */
function nonMaximumSuppression(
  magnitude: number[], 
  direction: number[], 
  width: number, 
  height: number
): number[] {
  const suppressed: number[] = new Array(magnitude.length).fill(0);
  
  for (let i = 0; i < magnitude.length; i++) {
    const y = Math.floor(i / (width - 2)) + 1;
    const x = (i % (width - 2)) + 1;
    
    if (y >= height - 1 || x >= width - 1) continue;
    
    const angle = direction[i] * 180 / Math.PI;
    let normalizedAngle = angle;
    if (normalizedAngle < 0) normalizedAngle += 180;
    
    let neighbor1 = 0, neighbor2 = 0;
    const currentMag = magnitude[i];
    
    // Determine neighbors based on gradient direction
    if ((normalizedAngle >= 0 && normalizedAngle < 22.5) || (normalizedAngle >= 157.5 && normalizedAngle <= 180)) {
      // Horizontal edge
      if (x > 0) neighbor1 = magnitude[i - 1] || 0;
      if (x < width - 3) neighbor2 = magnitude[i + 1] || 0;
    } else if (normalizedAngle >= 22.5 && normalizedAngle < 67.5) {
      // Diagonal edge (/)
      if (y > 0 && x < width - 3) neighbor1 = magnitude[i - (width - 2) + 1] || 0;
      if (y < height - 3 && x > 0) neighbor2 = magnitude[i + (width - 2) - 1] || 0;
    } else if (normalizedAngle >= 67.5 && normalizedAngle < 112.5) {
      // Vertical edge
      if (y > 0) neighbor1 = magnitude[i - (width - 2)] || 0;
      if (y < height - 3) neighbor2 = magnitude[i + (width - 2)] || 0;
    } else {
      // Diagonal edge (\)
      if (y > 0 && x > 0) neighbor1 = magnitude[i - (width - 2) - 1] || 0;
      if (y < height - 3 && x < width - 3) neighbor2 = magnitude[i + (width - 2) + 1] || 0;
    }
    
    // Suppress if not maximum
    if (currentMag >= neighbor1 && currentMag >= neighbor2) {
      suppressed[i] = currentMag;
    }
  }
  
  return suppressed;
}

/**
 * Double thresholding and edge tracking by hysteresis
 */
function doubleThresholding(
  magnitude: number[], 
  threshold1: number, 
  threshold2: number, 
  width: number, 
  height: number
): ImageData {
  const result = new ImageData(width, height);
  const edges = new Array(magnitude.length).fill(0);
  
  // Apply thresholds
  for (let i = 0; i < magnitude.length; i++) {
    if (magnitude[i] >= threshold2) {
      edges[i] = 255; // Strong edge
    } else if (magnitude[i] >= threshold1) {
      edges[i] = 128; // Weak edge
    } else {
      edges[i] = 0; // Not an edge
    }
  }
  
  // Edge tracking by hysteresis
  const visited = new Array(magnitude.length).fill(false);
  
  function trackEdge(index: number) {
    if (visited[index] || edges[index] === 0) return;
    
    visited[index] = true;
    if (edges[index] === 128) edges[index] = 255; // Promote weak edge to strong
    
    // Check 8-connected neighbors
    const y = Math.floor(index / (width - 2)) + 1;
    const x = (index % (width - 2)) + 1;
    
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        
        const ny = y + dy;
        const nx = x + dx;
        
        if (ny >= 1 && ny < height - 1 && nx >= 1 && nx < width - 1) {
          const neighborIndex = (ny - 1) * (width - 2) + (nx - 1);
          if (edges[neighborIndex] === 128) {
            trackEdge(neighborIndex);
          }
        }
      }
    }
  }
  
  // Start tracking from strong edges
  for (let i = 0; i < edges.length; i++) {
    if (edges[i] === 255 && !visited[i]) {
      trackEdge(i);
    }
  }
  
  // Suppress remaining weak edges
  for (let i = 0; i < edges.length; i++) {
    if (edges[i] === 128) edges[i] = 0;
  }
  
  // Convert to ImageData
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const resultIndex = (y * width + x) * 4;
      let value = 0;
      
      if (y >= 1 && y < height - 1 && x >= 1 && x < width - 1) {
        const edgeIndex = (y - 1) * (width - 2) + (x - 1);
        value = edges[edgeIndex];
      }
      
      // Invert for line art (white background, black lines)
      const inverted = 255 - value;
      result.data[resultIndex] = inverted;     // R
      result.data[resultIndex + 1] = inverted; // G
      result.data[resultIndex + 2] = inverted; // B
      result.data[resultIndex + 3] = 255;      // A
    }
  }
  
  return result;
}

/**
 * Apply morphological operations for line smoothing
 */
function smoothLines(imageData: ImageData, iterations: number = 1): ImageData {
  let result = new ImageData(new Uint8ClampedArray(imageData.data), imageData.width, imageData.height);
  
  for (let iter = 0; iter < iterations; iter++) {
    const temp = new ImageData(result.width, result.height);
    const { width, height, data } = result;
    
    // Apply opening operation (erosion followed by dilation)
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const centerIndex = (y * width + x) * 4;
        
        // Check 3x3 neighborhood for line continuity
        let neighbors = 0;
        let minValue = 255;
        
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const neighborIndex = ((y + dy) * width + (x + dx)) * 4;
            const neighborValue = data[neighborIndex];
            if (neighborValue < 128) neighbors++;
            minValue = Math.min(minValue, neighborValue);
          }
        }
        
        // Smooth isolated pixels and strengthen lines
        let newValue = data[centerIndex];
        if (neighbors >= 3) {
          newValue = Math.max(0, minValue - 20); // Strengthen lines
        } else if (neighbors === 1) {
          newValue = Math.min(255, data[centerIndex] + 50); // Remove isolated pixels
        }
        
        temp.data[centerIndex] = newValue;
        temp.data[centerIndex + 1] = newValue;
        temp.data[centerIndex + 2] = newValue;
        temp.data[centerIndex + 3] = 255;
      }
    }
    
    result = temp;
  }
  
  return result;
}

/**
 * Extract line segments from edge image for vectorization
 */
function extractLineSegments(imageData: ImageData): LineSegment[] {
  const { width, height, data } = imageData;
  const segments: LineSegment[] = [];
  const visited = new Array(width * height).fill(false);
  
  // Find edge pixels and trace them into line segments
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const pixelIndex = index * 4;
      
      if (!visited[index] && data[pixelIndex] < 128) { // Black pixel (edge)
        visited[index] = true;
        
        // Trace the line from this starting point
        const points: Point[] = [{ x, y }];
        const currentX = x;
        const currentY = y;
        
        // Follow the line in both directions
        for (const direction of [1, -1]) {
          let traceX = currentX;
          let traceY = currentY;
          
          while (true) {
            let found = false;
            
            // Look for the next connected pixel
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                
                const nextX = traceX + dx * direction;
                const nextY = traceY + dy * direction;
                const nextIndex = nextY * width + nextX;
                
                if (nextX >= 0 && nextX < width && nextY >= 0 && nextY < height &&
                    !visited[nextIndex] && data[nextIndex * 4] < 128) {
                  
                  visited[nextIndex] = true;
                  if (direction === 1) {
                    points.push({ x: nextX, y: nextY });
                  } else {
                    points.unshift({ x: nextX, y: nextY });
                  }
                  
                  traceX = nextX;
                  traceY = nextY;
                  found = true;
                  break;
                }
              }
              if (found) break;
            }
            
            if (!found) break;
          }
        }
        
        // Create line segments from traced points
        if (points.length >= 2) {
          // Simplify the line using Douglas-Peucker algorithm
          const simplified = simplifyLine(points, 1.0);
          
          for (let i = 0; i < simplified.length - 1; i++) {
            segments.push({
              start: simplified[i],
              end: simplified[i + 1],
              thickness: 1
            });
          }
        }
      }
    }
  }
  
  return segments;
}

/**
 * Douglas-Peucker line simplification algorithm
 */
function simplifyLine(points: Point[], tolerance: number): Point[] {
  if (points.length <= 2) return points;
  
  // Find the point with maximum distance from line between first and last
  let maxDistance = 0;
  let maxIndex = 0;
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  
  for (let i = 1; i < points.length - 1; i++) {
    const distance = pointToLineDistance(points[i], firstPoint, lastPoint);
    if (distance > maxDistance) {
      maxDistance = distance;
      maxIndex = i;
    }
  }
  
  // If max distance is greater than tolerance, recursively simplify
  if (maxDistance > tolerance) {
    const leftSegment = simplifyLine(points.slice(0, maxIndex + 1), tolerance);
    const rightSegment = simplifyLine(points.slice(maxIndex), tolerance);
    
    return [...leftSegment.slice(0, -1), ...rightSegment];
  } else {
    return [firstPoint, lastPoint];
  }
}

/**
 * Calculate distance from point to line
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
 * Generate SVG from line segments
 */
function generateSVG(segments: LineSegment[], width: number, height: number): string {
  const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .line { stroke: #000; stroke-width: 1; stroke-linecap: round; fill: none; }
  </style>
  <rect width="100%" height="100%" fill="white"/>
  ${segments.map(segment => 
    `<line class="line" x1="${segment.start.x}" y1="${segment.start.y}" x2="${segment.end.x}" y2="${segment.end.y}" stroke-width="${segment.thickness}"/>`
  ).join('\n  ')}
</svg>`;
  
  return svg;
}

/**
 * Load image from file and convert to ImageData
 */
export function loadImageFromFile(file: File): Promise<ProcessingResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      
      resolve({
        canvas,
        imageData,
        width: img.width,
        height: img.height
      });
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };
    
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Enhanced Canny edge detection function with advanced preprocessing
 */
export function cannyEdgeDetection(
  imageData: ImageData, 
  options: EdgeDetectionOptions = DETAIL_PRESETS.medium
): ImageData {
  // Step 1: Convert to grayscale
  let processed = toGrayscale(imageData);
  
  // Step 2: Apply bilateral filter for edge-preserving noise reduction (if enabled)
  if (options.useBilateralFilter) {
    processed = bilateralFilter(processed, options.bilateralSigmaColor, options.bilateralSigmaSpace);
  }
  
  // Step 3: Apply Gaussian blur for additional smoothing
  processed = gaussianBlur(processed, options.kernelSize, options.sigma);
  
  // Step 4: Calculate gradients
  const { magnitude, direction } = calculateGradients(processed);
  
  // Step 5: Non-maximum suppression
  const suppressed = nonMaximumSuppression(magnitude, direction, processed.width, processed.height);
  
  // Step 6: Double thresholding and edge tracking
  let edges = doubleThresholding(
    suppressed, 
    options.threshold1, 
    options.threshold2, 
    processed.width, 
    processed.height
  );
  
  // Step 7: Apply line smoothing (if enabled)
  if (options.lineSmoothing) {
    const smoothingIterations = options.quality === 'best' ? 2 : 1;
    edges = smoothLines(edges, smoothingIterations);
  }
  
  return edges;
}

/**
 * Process image file to line art
 */
export async function processImageToLineArt(
  file: File, 
  options: EdgeDetectionOptions = DETAIL_PRESETS.medium
): Promise<ProcessingResult> {
  const { canvas, imageData } = await loadImageFromFile(file);
  const lineArt = cannyEdgeDetection(imageData, options);
  
  // Update canvas with line art
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.putImageData(lineArt, 0, 0);
  }
  
  // Generate SVG if vector output is enabled
  let svgData: string | undefined;
  if (options.vectorOutput) {
    const segments = extractLineSegments(lineArt);
    svgData = generateSVG(segments, lineArt.width, lineArt.height);
  }
  
  return {
    canvas,
    imageData: lineArt,
    width: lineArt.width,
    height: lineArt.height,
    svgData
  };
}

/**
 * Download canvas as PNG file
 */
export function downloadCanvasAsPNG(canvas: HTMLCanvasElement, filename: string = 'line-art'): void {
  canvas.toBlob((blob) => {
    if (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }, 'image/png');
}

/**
 * Download SVG as file
 */
export function downloadSVG(svgData: string, filename: string = 'line-art'): void {
  const blob = new Blob([svgData], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Get preset options by detail level
 */
export function getPresetOptions(detail: 'low' | 'medium' | 'high'): EdgeDetectionOptions {
  return { ...DETAIL_PRESETS[detail] };
}

/**
 * Get quality preset options
 */
export function getQualityPresetOptions(quality: 'draft' | 'good' | 'best'): Partial<EdgeDetectionOptions> {
  return { ...QUALITY_PRESETS[quality] };
}

/**
 * Combine detail and quality presets
 */
export function getCombinedPresetOptions(
  detail: 'low' | 'medium' | 'high',
  quality: 'draft' | 'good' | 'best'
): EdgeDetectionOptions {
  const detailOptions = getPresetOptions(detail);
  const qualityOptions = getQualityPresetOptions(quality);
  
  return { ...detailOptions, ...qualityOptions };
}

/**
 * Create custom options with validation
 */
export function createCustomOptions(
  baseOptions: EdgeDetectionOptions,
  overrides: Partial<EdgeDetectionOptions>
): EdgeDetectionOptions {
  const options = { ...baseOptions, ...overrides };
  
  // Validate thresholds
  if (options.threshold1 >= options.threshold2) {
    throw new Error('threshold1 must be less than threshold2');
  }
  
  // Validate sigma and kernel size
  if (options.sigma <= 0) {
    throw new Error('sigma must be positive');
  }
  
  if (options.kernelSize % 2 === 0 || options.kernelSize < 3) {
    throw new Error('kernelSize must be odd and >= 3');
  }
  
  return options;
}