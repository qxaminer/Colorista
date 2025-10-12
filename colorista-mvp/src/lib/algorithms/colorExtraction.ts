export interface ExtractedColor {
  rgb: [number, number, number];
  hex: string;
  percentage: number;
}

export interface ColorExtractionResult {
  colors: ExtractedColor[];
  totalPixels: number;
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('')}`;
}

function euclideanDistance(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt(
    Math.pow(a[0] - b[0], 2) +
    Math.pow(a[1] - b[1], 2) +
    Math.pow(a[2] - b[2], 2)
  );
}

function kMeansCluster(pixels: [number, number, number][], k: number, maxIterations: number = 50): [number, number, number][] {
  if (pixels.length === 0) return [];
  
  // Initialize centroids randomly
  const centroids: [number, number, number][] = [];
  for (let i = 0; i < k; i++) {
    const randomPixel = pixels[Math.floor(Math.random() * pixels.length)];
    centroids.push([...randomPixel]);
  }

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    // Assign pixels to closest centroid
    const clusters: [number, number, number][][] = Array(k).fill(null).map(() => []);
    
    for (const pixel of pixels) {
      let minDistance = Infinity;
      let closestCentroidIndex = 0;
      
      for (let i = 0; i < centroids.length; i++) {
        const distance = euclideanDistance(pixel, centroids[i]);
        if (distance < minDistance) {
          minDistance = distance;
          closestCentroidIndex = i;
        }
      }
      
      clusters[closestCentroidIndex].push(pixel);
    }

    // Update centroids
    let hasChanged = false;
    for (let i = 0; i < centroids.length; i++) {
      if (clusters[i].length > 0) {
        const newCentroid: [number, number, number] = [
          clusters[i].reduce((sum, pixel) => sum + pixel[0], 0) / clusters[i].length,
          clusters[i].reduce((sum, pixel) => sum + pixel[1], 0) / clusters[i].length,
          clusters[i].reduce((sum, pixel) => sum + pixel[2], 0) / clusters[i].length
        ];
        
        if (euclideanDistance(centroids[i], newCentroid) > 1) {
          hasChanged = true;
        }
        centroids[i] = newCentroid;
      }
    }
    
    if (!hasChanged) break;
  }

  return centroids;
}

function getImagePixels(imageFile: File): Promise<[number, number, number][]> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      try {
        // Scale down large images for performance
        const maxDimension = 300;
        const scale = Math.min(maxDimension / img.width, maxDimension / img.height, 1);
        
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
        if (!imageData) {
          reject(new Error('Failed to get image data'));
          return;
        }

        const pixels: [number, number, number][] = [];
        const data = imageData.data;
        
        // Sample every nth pixel for performance (skip alpha channel)
        const sampleRate = Math.max(1, Math.floor(data.length / (4 * 10000))); // Max 10k pixels
        
        for (let i = 0; i < data.length; i += 4 * sampleRate) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const alpha = data[i + 3];
          
          // Skip transparent pixels
          if (alpha > 128) {
            pixels.push([r, g, b]);
          }
        }
        
        resolve(pixels);
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(imageFile);
  });
}

export async function extractDominantColors(
  imageFile: File, 
  numColors: number = 8
): Promise<ColorExtractionResult> {
  try {
    const pixels = await getImagePixels(imageFile);
    
    if (pixels.length === 0) {
      throw new Error('No valid pixels found in image');
    }

    // Use k-means clustering to find dominant colors
    const centroids = kMeansCluster(pixels, numColors);
    
    // Calculate color frequencies
    const colorCounts = new Map<string, { rgb: [number, number, number], count: number }>();
    
    for (const pixel of pixels) {
      let closestCentroid = centroids[0];
      let minDistance = Infinity;
      
      for (const centroid of centroids) {
        const distance = euclideanDistance(pixel, centroid);
        if (distance < minDistance) {
          minDistance = distance;
          closestCentroid = centroid;
        }
      }
      
      const key = closestCentroid.map(v => Math.round(v)).join(',');
      const existing = colorCounts.get(key);
      
      if (existing) {
        existing.count++;
      } else {
        colorCounts.set(key, { 
          rgb: [Math.round(closestCentroid[0]), Math.round(closestCentroid[1]), Math.round(closestCentroid[2])], 
          count: 1 
        });
      }
    }

    // Convert to result format and sort by frequency
    const colors: ExtractedColor[] = Array.from(colorCounts.values())
      .map(({ rgb, count }) => ({
        rgb,
        hex: rgbToHex(rgb[0], rgb[1], rgb[2]),
        percentage: (count / pixels.length) * 100
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, numColors);

    return {
      colors,
      totalPixels: pixels.length
    };
  } catch (error) {
    console.error('Color extraction failed:', error);
    throw new Error(`Failed to extract colors: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}