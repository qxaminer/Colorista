/**
 * Multi-brand colored pencil database
 * Supports Prismacolor, Faber-Castell, Caran d'Ache, and Custom pencils
 */

export interface PencilColor {
  id: string;
  number: string;
  name: string;
  brand: string;
  rgb: [number, number, number];
  hex: string;
  family: string;
  lightfastness: 'I' | 'II' | 'III' | 'IV' | 'V';
}

export interface PencilBrand {
  id: string;
  name: string;
  shortName: string;
  description: string;
  pencils: PencilColor[];
}

// Prismacolor Premier (24 core colors)
const PRISMACOLOR_PENCILS: PencilColor[] = [
  // REDS
  { id: 'PC924', number: '924', name: 'Crimson Red', brand: 'Prismacolor', rgb: [220, 20, 60], hex: '#DC143C', family: 'Red', lightfastness: 'I' },
  { id: 'PC923', number: '923', name: 'Scarlet Lake', brand: 'Prismacolor', rgb: [255, 36, 0], hex: '#FF2400', family: 'Red', lightfastness: 'II' },
  { id: 'PC922', number: '922', name: 'Poppy Red', brand: 'Prismacolor', rgb: [255, 69, 0], hex: '#FF4500', family: 'Red', lightfastness: 'II' },
  { id: 'PC937', number: '937', name: 'Tuscan Red', brand: 'Prismacolor', rgb: [124, 72, 72], hex: '#7C4848', family: 'Red', lightfastness: 'I' },
  { id: 'PC926', number: '926', name: 'Carmine Red', brand: 'Prismacolor', rgb: [150, 0, 24], hex: '#960018', family: 'Red', lightfastness: 'II' },
  
  // BLUES
  { id: 'PC933', number: '933', name: 'Violet Blue', brand: 'Prismacolor', rgb: [67, 84, 147], hex: '#435493', family: 'Blue', lightfastness: 'I' },
  { id: 'PC932', number: '932', name: 'Blue', brand: 'Prismacolor', rgb: [0, 123, 191], hex: '#007BBF', family: 'Blue', lightfastness: 'I' },
  { id: 'PC931', number: '931', name: 'Dark Blue', brand: 'Prismacolor', rgb: [0, 71, 137], hex: '#004789', family: 'Blue', lightfastness: 'I' },
  { id: 'PC919', number: '919', name: 'Non-Photo Blue', brand: 'Prismacolor', rgb: [164, 221, 237], hex: '#A4DDED', family: 'Blue', lightfastness: 'II' },
  { id: 'PC901', number: '901', name: 'Indigo Blue', brand: 'Prismacolor', rgb: [75, 0, 130], hex: '#4B0082', family: 'Blue', lightfastness: 'I' },
  
  // GREENS
  { id: 'PC910', number: '910', name: 'True Green', brand: 'Prismacolor', rgb: [0, 119, 73], hex: '#007749', family: 'Green', lightfastness: 'I' },
  { id: 'PC909', number: '909', name: 'Grass Green', brand: 'Prismacolor', rgb: [76, 153, 0], hex: '#4C9900', family: 'Green', lightfastness: 'I' },
  { id: 'PC913', number: '913', name: 'Spring Green', brand: 'Prismacolor', rgb: [0, 255, 127], hex: '#00FF7F', family: 'Green', lightfastness: 'II' },
  { id: 'PC908', number: '908', name: 'Dark Green', brand: 'Prismacolor', rgb: [0, 100, 0], hex: '#006400', family: 'Green', lightfastness: 'I' },
  
  // YELLOWS
  { id: 'PC916', number: '916', name: 'Canary Yellow', brand: 'Prismacolor', rgb: [255, 239, 0], hex: '#FFEF00', family: 'Yellow', lightfastness: 'II' },
  { id: 'PC917', number: '917', name: 'Sunburst Yellow', brand: 'Prismacolor', rgb: [255, 215, 0], hex: '#FFD700', family: 'Yellow', lightfastness: 'I' },
  { id: 'PC915', number: '915', name: 'Lemon Yellow', brand: 'Prismacolor', rgb: [255, 247, 0], hex: '#FFF700', family: 'Yellow', lightfastness: 'II' },
  { id: 'PC918', number: '918', name: 'Orange', brand: 'Prismacolor', rgb: [255, 165, 0], hex: '#FFA500', family: 'Orange', lightfastness: 'II' },
  
  // PURPLES
  { id: 'PC956', number: '956', name: 'Lilac', brand: 'Prismacolor', rgb: [200, 162, 200], hex: '#C8A2C8', family: 'Purple', lightfastness: 'I' },
  { id: 'PC994', number: '994', name: 'Process Red', brand: 'Prismacolor', rgb: [255, 0, 63], hex: '#FF003F', family: 'Pink', lightfastness: 'II' },
  
  // BROWNS & NEUTRALS
  { id: 'PC945', number: '945', name: 'Sienna Brown', brand: 'Prismacolor', rgb: [160, 82, 45], hex: '#A0522D', family: 'Brown', lightfastness: 'I' },
  { id: 'PC946', number: '946', name: 'Dark Brown', brand: 'Prismacolor', rgb: [101, 67, 33], hex: '#654321', family: 'Brown', lightfastness: 'I' },
  { id: 'PC935', number: '935', name: 'Black', brand: 'Prismacolor', rgb: [0, 0, 0], hex: '#000000', family: 'Neutral', lightfastness: 'I' },
  { id: 'PC938', number: '938', name: 'White', brand: 'Prismacolor', rgb: [255, 255, 255], hex: '#FFFFFF', family: 'Neutral', lightfastness: 'I' }
];

// Faber-Castell Polychromos (24 core colors)
const FABER_CASTELL_PENCILS: PencilColor[] = [
  // REDS
  { id: 'FC117', number: '117', name: 'Light Cadmium Red', brand: 'Faber-Castell', rgb: [255, 69, 69], hex: '#FF4545', family: 'Red', lightfastness: 'I' },
  { id: 'FC219', number: '219', name: 'Deep Scarlet Red', brand: 'Faber-Castell', rgb: [139, 0, 0], hex: '#8B0000', family: 'Red', lightfastness: 'I' },
  { id: 'FC225', number: '225', name: 'Dark Red', brand: 'Faber-Castell', rgb: [128, 0, 0], hex: '#800000', family: 'Red', lightfastness: 'I' },
  { id: 'FC126', number: '126', name: 'Permanent Carmine', brand: 'Faber-Castell', rgb: [165, 42, 42], hex: '#A52A2A', family: 'Red', lightfastness: 'I' },
  { id: 'FC115', number: '115', name: 'Dark Cadmium Orange', brand: 'Faber-Castell', rgb: [255, 140, 0], hex: '#FF8C00', family: 'Orange', lightfastness: 'I' },
  
  // BLUES
  { id: 'FC110', number: '110', name: 'Phthalo Blue', brand: 'Faber-Castell', rgb: [0, 55, 103], hex: '#003767', family: 'Blue', lightfastness: 'I' },
  { id: 'FC120', number: '120', name: 'Ultramarine', brand: 'Faber-Castell', rgb: [18, 10, 143], hex: '#120A8F', family: 'Blue', lightfastness: 'I' },
  { id: 'FC145', number: '145', name: 'Light Phthalo Blue', brand: 'Faber-Castell', rgb: [135, 206, 235], hex: '#87CEEB', family: 'Blue', lightfastness: 'I' },
  { id: 'FC151', number: '151', name: 'Helioblue Reddish', brand: 'Faber-Castell', rgb: [70, 130, 180], hex: '#4682B4', family: 'Blue', lightfastness: 'I' },
  { id: 'FC247', number: '247', name: 'Indanthrene Blue', brand: 'Faber-Castell', rgb: [25, 25, 112], hex: '#191970', family: 'Blue', lightfastness: 'I' },
  
  // GREENS
  { id: 'FC161', number: '161', name: 'Phthalo Green', brand: 'Faber-Castell', rgb: [0, 128, 55], hex: '#008037', family: 'Green', lightfastness: 'I' },
  { id: 'FC166', number: '166', name: 'Grass Green', brand: 'Faber-Castell', rgb: [50, 205, 50], hex: '#32CD32', family: 'Green', lightfastness: 'I' },
  { id: 'FC168', number: '168', name: 'Earth Green Yellowish', brand: 'Faber-Castell', rgb: [154, 205, 50], hex: '#9ACD32', family: 'Green', lightfastness: 'I' },
  { id: 'FC165', number: '165', name: 'Juniper Green', brand: 'Faber-Castell', rgb: [34, 139, 34], hex: '#228B22', family: 'Green', lightfastness: 'I' },
  
  // YELLOWS
  { id: 'FC107', number: '107', name: 'Cadmium Yellow', brand: 'Faber-Castell', rgb: [255, 215, 0], hex: '#FFD700', family: 'Yellow', lightfastness: 'I' },
  { id: 'FC104', number: '104', name: 'Light Yellow Glaze', brand: 'Faber-Castell', rgb: [255, 255, 224], hex: '#FFFFE0', family: 'Yellow', lightfastness: 'II' },
  { id: 'FC109', number: '109', name: 'Dark Chrome Yellow', brand: 'Faber-Castell', rgb: [255, 140, 0], hex: '#FF8C00', family: 'Orange', lightfastness: 'I' },
  { id: 'FC111', number: '111', name: 'Cadmium Orange', brand: 'Faber-Castell', rgb: [255, 99, 71], hex: '#FF6347', family: 'Orange', lightfastness: 'I' },
  
  // PURPLES
  { id: 'FC136', number: '136', name: 'Purple Violet', brand: 'Faber-Castell', rgb: [138, 43, 226], hex: '#8A2BE2', family: 'Purple', lightfastness: 'I' },
  { id: 'FC194', number: '194', name: 'Red Violet', brand: 'Faber-Castell', rgb: [199, 21, 133], hex: '#C71585', family: 'Purple', lightfastness: 'I' },
  
  // BROWNS & NEUTRALS
  { id: 'FC175', number: '175', name: 'Dark Sepia', brand: 'Faber-Castell', rgb: [92, 51, 23], hex: '#5C3317', family: 'Brown', lightfastness: 'I' },
  { id: 'FC180', number: '180', name: 'Raw Umber', brand: 'Faber-Castell', rgb: [115, 74, 18], hex: '#734A12', family: 'Brown', lightfastness: 'I' },
  { id: 'FC199', number: '199', name: 'Black', brand: 'Faber-Castell', rgb: [0, 0, 0], hex: '#000000', family: 'Neutral', lightfastness: 'I' },
  { id: 'FC101', number: '101', name: 'White', brand: 'Faber-Castell', rgb: [255, 255, 255], hex: '#FFFFFF', family: 'Neutral', lightfastness: 'I' }
];

// Caran d'Ache Luminance (24 core colors)
const CARAN_DACHE_PENCILS: PencilColor[] = [
  // REDS
  { id: 'CD070', number: '070', name: 'Scarlet', brand: 'Caran d\'Ache', rgb: [255, 36, 0], hex: '#FF2400', family: 'Red', lightfastness: 'I' },
  { id: 'CD080', number: '080', name: 'Carmine', brand: 'Caran d\'Ache', rgb: [220, 20, 60], hex: '#DC143C', family: 'Red', lightfastness: 'I' },
  { id: 'CD350', number: '350', name: 'Purplish Red', brand: 'Caran d\'Ache', rgb: [178, 34, 34], hex: '#B22222', family: 'Red', lightfastness: 'I' },
  { id: 'CD075', number: '075', name: 'Indian Red', brand: 'Caran d\'Ache', rgb: [205, 92, 92], hex: '#CD5C5C', family: 'Red', lightfastness: 'I' },
  { id: 'CD030', number: '030', name: 'Orange', brand: 'Caran d\'Ache', rgb: [255, 165, 0], hex: '#FFA500', family: 'Orange', lightfastness: 'I' },
  
  // BLUES
  { id: 'CD140', number: '140', name: 'Ultramarine', brand: 'Caran d\'Ache', rgb: [25, 25, 112], hex: '#191970', family: 'Blue', lightfastness: 'I' },
  { id: 'CD159', number: '159', name: 'Prussian Blue', brand: 'Caran d\'Ache', rgb: [0, 49, 83], hex: '#003153', family: 'Blue', lightfastness: 'I' },
  { id: 'CD290', number: '290', name: 'Intense Blue', brand: 'Caran d\'Ache', rgb: [0, 91, 187], hex: '#005BBB', family: 'Blue', lightfastness: 'I' },
  { id: 'CD661', number: '661', name: 'Light Blue', brand: 'Caran d\'Ache', rgb: [173, 216, 230], hex: '#ADD8E6', family: 'Blue', lightfastness: 'I' },
  { id: 'CD131', number: '131', name: 'Periwinkle Blue', brand: 'Caran d\'Ache', rgb: [102, 102, 255], hex: '#6666FF', family: 'Blue', lightfastness: 'I' },
  
  // GREENS
  { id: 'CD210', number: '210', name: 'Emerald Green', brand: 'Caran d\'Ache', rgb: [0, 201, 87], hex: '#00C957', family: 'Green', lightfastness: 'I' },
  { id: 'CD470', number: '470', name: 'Spring Green', brand: 'Caran d\'Ache', rgb: [0, 255, 127], hex: '#00FF7F', family: 'Green', lightfastness: 'I' },
  { id: 'CD245', number: '245', name: 'Light Green', brand: 'Caran d\'Ache', rgb: [144, 238, 144], hex: '#90EE90', family: 'Green', lightfastness: 'I' },
  { id: 'CD229', number: '229', name: 'Dark Green', brand: 'Caran d\'Ache', rgb: [0, 100, 0], hex: '#006400', family: 'Green', lightfastness: 'I' },
  
  // YELLOWS
  { id: 'CD010', number: '010', name: 'Yellow', brand: 'Caran d\'Ache', rgb: [255, 255, 0], hex: '#FFFF00', family: 'Yellow', lightfastness: 'I' },
  { id: 'CD015', number: '015', name: 'Olive Yellow', brand: 'Caran d\'Ache', rgb: [189, 183, 107], hex: '#BDB76B', family: 'Yellow', lightfastness: 'I' },
  { id: 'CD820', number: '820', name: 'Golden Yellow', brand: 'Caran d\'Ache', rgb: [255, 215, 0], hex: '#FFD700', family: 'Yellow', lightfastness: 'I' },
  { id: 'CD025', number: '025', name: 'Light Orange', brand: 'Caran d\'Ache', rgb: [255, 218, 185], hex: '#FFDAB9', family: 'Orange', lightfastness: 'I' },
  
  // PURPLES
  { id: 'CD120', number: '120', name: 'Violet', brand: 'Caran d\'Ache', rgb: [138, 43, 226], hex: '#8A2BE2', family: 'Purple', lightfastness: 'I' },
  { id: 'CD110', number: '110', name: 'Lilac', brand: 'Caran d\'Ache', rgb: [200, 162, 200], hex: '#C8A2C8', family: 'Purple', lightfastness: 'I' },
  
  // BROWNS & NEUTRALS
  { id: 'CD407', number: '407', name: 'Sepia', brand: 'Caran d\'Ache', rgb: [112, 66, 20], hex: '#704214', family: 'Brown', lightfastness: 'I' },
  { id: 'CD049', number: '049', name: 'Raw Umber', brand: 'Caran d\'Ache', rgb: [115, 74, 18], hex: '#734A12', family: 'Brown', lightfastness: 'I' },
  { id: 'CD009', number: '009', name: 'Black', brand: 'Caran d\'Ache', rgb: [0, 0, 0], hex: '#000000', family: 'Neutral', lightfastness: 'I' },
  { id: 'CD001', number: '001', name: 'White', brand: 'Caran d\'Ache', rgb: [255, 255, 255], hex: '#FFFFFF', family: 'Neutral', lightfastness: 'I' }
];

// Custom/Generic pencils (empty by default, user can add)
const CUSTOM_PENCILS: PencilColor[] = [];

export const PENCIL_BRANDS: PencilBrand[] = [
  {
    id: 'prismacolor',
    name: 'Prismacolor Premier',
    shortName: 'Prismacolor',
    description: 'Professional-quality wax-based colored pencils with excellent blendability',
    pencils: PRISMACOLOR_PENCILS
  },
  {
    id: 'faber-castell',
    name: 'Faber-Castell Polychromos',
    shortName: 'Faber-Castell',
    description: 'Oil-based colored pencils with exceptional lightfastness and precision',
    pencils: FABER_CASTELL_PENCILS
  },
  {
    id: 'caran-dache',
    name: 'Caran d\'Ache Luminance',
    shortName: 'Caran d\'Ache',
    description: 'Premium wax-based pencils with superior lightfastness ratings',
    pencils: CARAN_DACHE_PENCILS
  },
  {
    id: 'custom',
    name: 'Custom/Generic',
    shortName: 'Custom',
    description: 'Add your own pencils or generic colored pencils',
    pencils: CUSTOM_PENCILS
  }
];

/**
 * Get all pencils for a specific brand
 */
export function getPencilsByBrand(brandId: string): PencilColor[] {
  const brand = PENCIL_BRANDS.find(b => b.id === brandId);
  return brand ? brand.pencils : [];
}

/**
 * Get brand information by ID
 */
export function getBrandById(brandId: string): PencilBrand | undefined {
  return PENCIL_BRANDS.find(b => b.id === brandId);
}

/**
 * Get all available brands
 */
export function getAllBrands(): PencilBrand[] {
  return PENCIL_BRANDS;
}

/**
 * Get pencil by ID across all brands
 */
export function getPencilById(pencilId: string): PencilColor | undefined {
  for (const brand of PENCIL_BRANDS) {
    const pencil = brand.pencils.find(p => p.id === pencilId);
    if (pencil) return pencil;
  }
  return undefined;
}

/**
 * Add custom pencil to the custom brand
 */
export function addCustomPencil(pencil: Omit<PencilColor, 'brand'>): void {
  const customBrand = PENCIL_BRANDS.find(b => b.id === 'custom');
  if (customBrand) {
    const customPencil: PencilColor = {
      ...pencil,
      brand: 'Custom'
    };
    customBrand.pencils.push(customPencil);
  }
}

/**
 * Get all color families across all brands
 */
export function getAllColorFamilies(): string[] {
  const families = new Set<string>();
  PENCIL_BRANDS.forEach(brand => {
    brand.pencils.forEach(pencil => {
      families.add(pencil.family);
    });
  });
  return Array.from(families).sort();
}

/**
 * Search pencils by name across all brands
 */
export function searchPencilsByName(query: string, brandId?: string): PencilColor[] {
  const lowercaseQuery = query.toLowerCase();
  let pencilsToSearch: PencilColor[] = [];
  
  if (brandId) {
    pencilsToSearch = getPencilsByBrand(brandId);
  } else {
    pencilsToSearch = PENCIL_BRANDS.flatMap(brand => brand.pencils);
  }
  
  return pencilsToSearch.filter(pencil => 
    pencil.name.toLowerCase().includes(lowercaseQuery) ||
    pencil.number.includes(query)
  );
}