export interface ColorPosition {
  x: number;
  y: number;
  hue: number;
  saturation: number;
  lightness: number;
}

export interface PencilColor {
  id: string;
  name: string;
  brand: string;
  rgb: [number, number, number];
  hex: string;
}

// Convert RGB to HSL
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h: number, s: number;
  const l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: h = 0;
    }
    h /= 6;
  }

  return [h * 360, s * 100, l * 100];
}

// Convert HSL hue (0-360) to angle in radians for color wheel positioning
export function hueToAngle(hue: number): number {
  // Convert hue to radians and rotate so red (0°) is at top
  return ((hue - 90) * Math.PI) / 180;
}

// Calculate color distance in LAB color space for better perceptual accuracy
export function calculateProximity(color1: [number, number, number], color2: [number, number, number]): number {
  // Simple RGB Euclidean distance for now (can be improved with LAB conversion)
  const [r1, g1, b1] = color1;
  const [r2, g2, b2] = color2;
  
  return Math.sqrt(
    Math.pow(r2 - r1, 2) +
    Math.pow(g2 - g1, 2) +
    Math.pow(b2 - b1, 2)
  );
}

// Position a color on the color wheel based on its hue and saturation
export function positionOnWheel(
  rgb: [number, number, number], 
  centerX: number, 
  centerY: number, 
  radius: number
): ColorPosition {
  const [hue, saturation, lightness] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
  
  // Use saturation to determine distance from center (0-100% maps to 0-radius)
  const distance = (saturation / 100) * radius;
  const angle = hueToAngle(hue);
  
  const x = centerX + Math.cos(angle) * distance;
  const y = centerY + Math.sin(angle) * distance;
  
  return {
    x,
    y,
    hue,
    saturation,
    lightness
  };
}

// Find the closest pencil colors to an artwork color
export function findClosestPencils(
  artworkColor: [number, number, number],
  pencils: PencilColor[],
  maxResults: number = 3
): Array<PencilColor & { distance: number }> {
  return pencils
    .map(pencil => ({
      ...pencil,
      distance: calculateProximity(artworkColor, pencil.rgb)
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, maxResults);
}

// Mock Prismacolor pencil data
export const MOCK_PENCIL_DATA: PencilColor[] = [
  // Reds
  { id: 'pc-924', name: 'Crimson Red', brand: 'Prismacolor', rgb: [220, 20, 60], hex: '#DC143C' },
  { id: 'pc-923', name: 'Scarlet Lake', brand: 'Prismacolor', rgb: [255, 36, 0], hex: '#FF2400' },
  { id: 'pc-922', name: 'Poppy Red', brand: 'Prismacolor', rgb: [255, 69, 0], hex: '#FF4500' },
  { id: 'pc-937', name: 'Tuscan Red', brand: 'Prismacolor', rgb: [124, 72, 72], hex: '#7C4848' },
  
  // Blues  
  { id: 'pc-933', name: 'Violet Blue', brand: 'Prismacolor', rgb: [67, 84, 147], hex: '#435493' },
  { id: 'pc-932', name: 'Blue', brand: 'Prismacolor', rgb: [0, 123, 191], hex: '#007BBF' },
  { id: 'pc-931', name: 'Dark Blue', brand: 'Prismacolor', rgb: [0, 71, 137], hex: '#004789' },
  { id: 'pc-919', name: 'Non-Photo Blue', brand: 'Prismacolor', rgb: [164, 221, 237], hex: '#A4DDED' },
  
  // Greens
  { id: 'pc-910', name: 'True Green', brand: 'Prismacolor', rgb: [0, 119, 73], hex: '#007749' },
  { id: 'pc-909', name: 'Grass Green', brand: 'Prismacolor', rgb: [76, 153, 0], hex: '#4C9900' },
  { id: 'pc-913', name: 'Spring Green', brand: 'Prismacolor', rgb: [0, 255, 127], hex: '#00FF7F' },
  { id: 'pc-908', name: 'Dark Green', brand: 'Prismacolor', rgb: [0, 100, 0], hex: '#006400' },
  
  // Yellows
  { id: 'pc-916', name: 'Canary Yellow', brand: 'Prismacolor', rgb: [255, 239, 0], hex: '#FFEF00' },
  { id: 'pc-917', name: 'Sunburst Yellow', brand: 'Prismacolor', rgb: [255, 215, 0], hex: '#FFD700' },
  { id: 'pc-915', name: 'Lemon Yellow', brand: 'Prismacolor', rgb: [255, 247, 0], hex: '#FFF700' },
  { id: 'pc-914', name: 'Cream', brand: 'Prismacolor', rgb: [255, 253, 208], hex: '#FFFDD0' },
  
  // Purples
  { id: 'pc-956', name: 'Lilac', brand: 'Prismacolor', rgb: [200, 162, 200], hex: '#C8A2C8' },
  { id: 'pc-932', name: 'Violet', brand: 'Prismacolor', rgb: [138, 43, 226], hex: '#8A2BE2' },
  { id: 'pc-931', name: 'Dark Purple', brand: 'Prismacolor', rgb: [75, 0, 130], hex: '#4B0082' },
  
  // Oranges
  { id: 'pc-918', name: 'Orange', brand: 'Prismacolor', rgb: [255, 165, 0], hex: '#FFA500' },
  { id: 'pc-1003', name: 'Spanish Orange', brand: 'Prismacolor', rgb: [232, 97, 0], hex: '#E86100' },
  { id: 'pc-1002', name: 'Yellowed Orange', brand: 'Prismacolor', rgb: [255, 179, 0], hex: '#FFB300' },
  
  // Browns
  { id: 'pc-945', name: 'Sienna Brown', brand: 'Prismacolor', rgb: [160, 82, 45], hex: '#A0522D' },
  { id: 'pc-946', name: 'Dark Brown', brand: 'Prismacolor', rgb: [101, 67, 33], hex: '#654321' },
  { id: 'pc-947', name: 'Light Brown', brand: 'Prismacolor', rgb: [181, 101, 29], hex: '#B5651D' },
];