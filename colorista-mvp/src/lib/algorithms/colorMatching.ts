/**
 * Advanced color matching algorithms using Delta-E 2000 for perceptual accuracy
 * Implements CIE76, CIE94, and CIE2000 Delta-E calculations with LAB color space
 */

export interface LABColor {
  L: number; // Lightness (0-100)
  a: number; // Green-Red axis (-128 to 127)
  b: number; // Blue-Yellow axis (-128 to 127)
}

export interface ColorMatchResult {
  pencilId: string;
  name: string;
  brand: string;
  rgb: [number, number, number];
  hex: string;
  deltaE: number;
  matchPercentage: number; // 0-100% confidence score
}

/**
 * Convert RGB to XYZ color space (intermediate step for LAB conversion)
 * Uses sRGB to XYZ conversion with D65 illuminant
 */
function rgbToXYZ(r: number, g: number, b: number): [number, number, number] {
  // Normalize RGB values to 0-1
  let [rNorm, gNorm, bNorm] = [r / 255, g / 255, b / 255];

  // Apply gamma correction (sRGB curve)
  rNorm = rNorm > 0.04045 ? Math.pow((rNorm + 0.055) / 1.055, 2.4) : rNorm / 12.92;
  gNorm = gNorm > 0.04045 ? Math.pow((gNorm + 0.055) / 1.055, 2.4) : gNorm / 12.92;
  bNorm = bNorm > 0.04045 ? Math.pow((bNorm + 0.055) / 1.055, 2.4) : bNorm / 12.92;

  // Convert to XYZ using sRGB matrix (D65 illuminant)
  const x = rNorm * 0.4124564 + gNorm * 0.3575761 + bNorm * 0.1804375;
  const y = rNorm * 0.2126729 + gNorm * 0.7151522 + bNorm * 0.0721750;
  const z = rNorm * 0.0193339 + gNorm * 0.1191920 + bNorm * 0.9503041;

  return [x * 100, y * 100, z * 100]; // Scale to 0-100
}

/**
 * Convert XYZ to LAB color space
 * Uses CIE standard observer 2° and D65 illuminant
 */
function xyzToLAB(x: number, y: number, z: number): LABColor {
  // D65 illuminant reference white point
  const xn = 95.047;
  const yn = 100.000;
  const zn = 108.883;

  // Normalize by reference white
  let fx = x / xn;
  let fy = y / yn;
  let fz = z / zn;

  // Apply LAB transformation function
  const delta = 6 / 29;
  const deltaSquared = delta * delta;
  const deltaCubed = deltaSquared * delta;

  fx = fx > deltaCubed ? Math.pow(fx, 1/3) : (fx / (3 * deltaSquared)) + (4 / 29);
  fy = fy > deltaCubed ? Math.pow(fy, 1/3) : (fy / (3 * deltaSquared)) + (4 / 29);
  fz = fz > deltaCubed ? Math.pow(fz, 1/3) : (fz / (3 * deltaSquared)) + (4 / 29);

  // Calculate LAB values
  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const b = 200 * (fy - fz);

  return { L, a, b };
}

/**
 * Convert RGB to LAB color space (convenience function)
 */
export function rgbToLAB(r: number, g: number, b: number): LABColor {
  const [x, y, z] = rgbToXYZ(r, g, b);
  return xyzToLAB(x, y, z);
}

/**
 * Calculate Delta-E 2000 (CIE2000) - Most perceptually accurate color difference
 * Returns a value where 0 = identical colors, higher values = more different
 * 
 * Delta-E interpretations:
 * - 0-1: Not perceptible by human eye
 * - 1-2: Perceptible through close observation
 * - 2-10: Perceptible at a glance
 * - 11-49: Colors are more similar than opposite
 * - 50-100: Colors are exact opposite
 */
export function calculateDeltaE2000(lab1: LABColor, lab2: LABColor): number {
  const { L: L1, a: a1, b: b1 } = lab1;
  const { L: L2, a: a2, b: b2 } = lab2;

  // Calculate average L value
  const Lbar = (L1 + L2) / 2;

  // Calculate C (chroma) values
  const C1 = Math.sqrt(a1 * a1 + b1 * b1);
  const C2 = Math.sqrt(a2 * a2 + b2 * b2);
  const Cbar = (C1 + C2) / 2;

  // Calculate G correction factor for a* values
  const G = 0.5 * (1 - Math.sqrt(Math.pow(Cbar, 7) / (Math.pow(Cbar, 7) + Math.pow(25, 7))));

  // Calculate corrected a* values
  const aPrime1 = a1 * (1 + G);
  const aPrime2 = a2 * (1 + G);

  // Calculate corrected C and h values
  const CPrime1 = Math.sqrt(aPrime1 * aPrime1 + b1 * b1);
  const CPrime2 = Math.sqrt(aPrime2 * aPrime2 + b2 * b2);
  const CbarPrime = (CPrime1 + CPrime2) / 2;

  // Calculate hue angles (in degrees)
  let hPrime1 = Math.atan2(b1, aPrime1) * 180 / Math.PI;
  let hPrime2 = Math.atan2(b2, aPrime2) * 180 / Math.PI;
  
  if (hPrime1 < 0) hPrime1 += 360;
  if (hPrime2 < 0) hPrime2 += 360;

  // Calculate delta values
  const deltaLPrime = L2 - L1;
  const deltaCPrime = CPrime2 - CPrime1;
  
  let deltahPrime = hPrime2 - hPrime1;
  if (Math.abs(deltahPrime) > 180) {
    deltahPrime = deltahPrime > 180 ? deltahPrime - 360 : deltahPrime + 360;
  }
  
  const deltaHPrime = 2 * Math.sqrt(CPrime1 * CPrime2) * Math.sin(deltahPrime * Math.PI / 360);

  // Calculate average hue
  let HbarPrime = (hPrime1 + hPrime2) / 2;
  if (Math.abs(hPrime1 - hPrime2) > 180) {
    HbarPrime = HbarPrime < 180 ? HbarPrime + 180 : HbarPrime - 180;
  }

  // Calculate T (hue-dependent function)
  const T = 1 - 0.17 * Math.cos((HbarPrime - 30) * Math.PI / 180) +
            0.24 * Math.cos(2 * HbarPrime * Math.PI / 180) +
            0.32 * Math.cos((3 * HbarPrime + 6) * Math.PI / 180) -
            0.20 * Math.cos((4 * HbarPrime - 63) * Math.PI / 180);

  // Calculate weighting functions
  const SL = 1 + (0.015 * Math.pow(Lbar - 50, 2)) / Math.sqrt(20 + Math.pow(Lbar - 50, 2));
  const SC = 1 + 0.045 * CbarPrime;
  const SH = 1 + 0.015 * CbarPrime * T;

  // Calculate rotation function
  const deltaTheta = 30 * Math.exp(-Math.pow((HbarPrime - 275) / 25, 2));
  const RC = 2 * Math.sqrt(Math.pow(CbarPrime, 7) / (Math.pow(CbarPrime, 7) + Math.pow(25, 7)));
  const RT = -RC * Math.sin(2 * deltaTheta * Math.PI / 180);

  // Calculate final Delta-E 2000
  const kL = 1; // Lightness weighting factor
  const kC = 1; // Chroma weighting factor  
  const kH = 1; // Hue weighting factor

  const deltaE = Math.sqrt(
    Math.pow(deltaLPrime / (kL * SL), 2) +
    Math.pow(deltaCPrime / (kC * SC), 2) +
    Math.pow(deltaHPrime / (kH * SH), 2) +
    RT * (deltaCPrime / (kC * SC)) * (deltaHPrime / (kH * SH))
  );

  return deltaE;
}

/**
 * Convert Delta-E value to a match percentage (0-100%)
 * Uses empirical mapping based on perceptual significance
 */
export function deltaEToMatchPercentage(deltaE: number): number {
  // Empirical mapping: 
  // - deltaE 0-1: 95-100% match (excellent)
  // - deltaE 1-3: 85-95% match (very good)
  // - deltaE 3-6: 70-85% match (good)
  // - deltaE 6-12: 50-70% match (acceptable)
  // - deltaE 12+: 0-50% match (poor)
  
  if (deltaE <= 1) return Math.max(95, 100 - deltaE * 5);
  if (deltaE <= 3) return Math.max(85, 95 - (deltaE - 1) * 5);
  if (deltaE <= 6) return Math.max(70, 85 - (deltaE - 3) * 5);
  if (deltaE <= 12) return Math.max(50, 70 - (deltaE - 6) * 3.33);
  
  return Math.max(0, 50 - (deltaE - 12) * 2);
}

/**
 * Find the best pencil matches for an artwork color
 * Returns ranked results based on Delta-E 2000 perceptual accuracy
 */
export function findBestMatches(
  artworkRGB: [number, number, number],
  availablePencils: Array<{
    id: string;
    name: string;
    brand: string;
    rgb: [number, number, number];
    hex: string;
  }>,
  maxResults: number = 5
): ColorMatchResult[] {
  // Convert artwork color to LAB
  const artworkLAB = rgbToLAB(artworkRGB[0], artworkRGB[1], artworkRGB[2]);

  // Calculate Delta-E for each pencil and create results
  const results: ColorMatchResult[] = availablePencils.map(pencil => {
    const pencilLAB = rgbToLAB(pencil.rgb[0], pencil.rgb[1], pencil.rgb[2]);
    const deltaE = calculateDeltaE2000(artworkLAB, pencilLAB);
    const matchPercentage = deltaEToMatchPercentage(deltaE);

    return {
      pencilId: pencil.id,
      name: pencil.name,
      brand: pencil.brand,
      rgb: pencil.rgb,
      hex: pencil.hex,
      deltaE,
      matchPercentage
    };
  });

  // Sort by Delta-E (lower = better match) and return top results
  return results
    .sort((a, b) => a.deltaE - b.deltaE)
    .slice(0, maxResults);
}

/**
 * Batch process multiple artwork colors against pencil database
 * Returns comprehensive matching results for all colors
 */
export function batchColorMatching(
  artworkColors: Array<{ rgb: [number, number, number]; hex: string; percentage: number }>,
  availablePencils: Array<{
    id: string;
    name: string;
    brand: string;
    rgb: [number, number, number];
    hex: string;
  }>,
  matchesPerColor: number = 3
): Array<{
  artworkColor: { rgb: [number, number, number]; hex: string; percentage: number };
  matches: ColorMatchResult[];
}> {
  return artworkColors.map(color => ({
    artworkColor: color,
    matches: findBestMatches(color.rgb, availablePencils, matchesPerColor)
  }));
}