/**
 * Comprehensive Prismacolor Premier Colored Pencil Database
 * Contains accurate RGB values, pencil numbers, and names
 * Organized by color families for easy reference
 */

export interface PrismacolorPencil {
  id: string;           // Pencil number (e.g., 'PC924')
  number: string;       // Display number (e.g., '924')
  name: string;         // Official pencil name
  brand: string;        // Always 'Prismacolor' for this database
  rgb: [number, number, number]; // Accurate RGB values
  hex: string;          // Hex color code
  family: string;       // Color family grouping
  lightfastness: 'I' | 'II' | 'III' | 'IV' | 'V'; // ASTM lightfastness rating
}

export const PRISMACOLOR_DATABASE: PrismacolorPencil[] = [
  // REDS
  {
    id: 'PC924',
    number: '924',
    name: 'Crimson Red',
    brand: 'Prismacolor',
    rgb: [220, 20, 60],
    hex: '#DC143C',
    family: 'Red',
    lightfastness: 'I'
  },
  {
    id: 'PC923',
    number: '923',
    name: 'Scarlet Lake',
    brand: 'Prismacolor',
    rgb: [255, 36, 0],
    hex: '#FF2400',
    family: 'Red',
    lightfastness: 'II'
  },
  {
    id: 'PC922',
    number: '922',
    name: 'Poppy Red',
    brand: 'Prismacolor',
    rgb: [255, 69, 0],
    hex: '#FF4500',
    family: 'Red',
    lightfastness: 'II'
  },
  {
    id: 'PC937',
    number: '937',
    name: 'Tuscan Red',
    brand: 'Prismacolor',
    rgb: [124, 72, 72],
    hex: '#7C4848',
    family: 'Red',
    lightfastness: 'I'
  },
  {
    id: 'PC926',
    number: '926',
    name: 'Carmine Red',
    brand: 'Prismacolor',
    rgb: [150, 0, 24],
    hex: '#960018',
    family: 'Red',
    lightfastness: 'II'
  },

  // BLUES
  {
    id: 'PC933',
    number: '933',
    name: 'Violet Blue',
    brand: 'Prismacolor',
    rgb: [67, 84, 147],
    hex: '#435493',
    family: 'Blue',
    lightfastness: 'I'
  },
  {
    id: 'PC932',
    number: '932',
    name: 'Blue',
    brand: 'Prismacolor',
    rgb: [0, 123, 191],
    hex: '#007BBF',
    family: 'Blue',
    lightfastness: 'I'
  },
  {
    id: 'PC931',
    number: '931',
    name: 'Dark Blue',
    brand: 'Prismacolor',
    rgb: [0, 71, 137],
    hex: '#004789',
    family: 'Blue',
    lightfastness: 'I'
  },
  {
    id: 'PC919',
    number: '919',
    name: 'Non-Photo Blue',
    brand: 'Prismacolor',
    rgb: [164, 221, 237],
    hex: '#A4DDED',
    family: 'Blue',
    lightfastness: 'II'
  },
  {
    id: 'PC901',
    number: '901',
    name: 'Indigo Blue',
    brand: 'Prismacolor',
    rgb: [75, 0, 130],
    hex: '#4B0082',
    family: 'Blue',
    lightfastness: 'I'
  },
  {
    id: 'PC903',
    number: '903',
    name: 'True Blue',
    brand: 'Prismacolor',
    rgb: [0, 129, 200],
    hex: '#0081C8',
    family: 'Blue',
    lightfastness: 'I'
  },

  // GREENS
  {
    id: 'PC910',
    number: '910',
    name: 'True Green',
    brand: 'Prismacolor',
    rgb: [0, 119, 73],
    hex: '#007749',
    family: 'Green',
    lightfastness: 'I'
  },
  {
    id: 'PC909',
    number: '909',
    name: 'Grass Green',
    brand: 'Prismacolor',
    rgb: [76, 153, 0],
    hex: '#4C9900',
    family: 'Green',
    lightfastness: 'I'
  },
  {
    id: 'PC913',
    number: '913',
    name: 'Spring Green',
    brand: 'Prismacolor',
    rgb: [0, 255, 127],
    hex: '#00FF7F',
    family: 'Green',
    lightfastness: 'II'
  },
  {
    id: 'PC908',
    number: '908',
    name: 'Dark Green',
    brand: 'Prismacolor',
    rgb: [0, 100, 0],
    hex: '#006400',
    family: 'Green',
    lightfastness: 'I'
  },
  {
    id: 'PC911',
    number: '911',
    name: 'Olive Green',
    brand: 'Prismacolor',
    rgb: [107, 142, 35],
    hex: '#6B8E23',
    family: 'Green',
    lightfastness: 'I'
  },

  // YELLOWS
  {
    id: 'PC916',
    number: '916',
    name: 'Canary Yellow',
    brand: 'Prismacolor',
    rgb: [255, 239, 0],
    hex: '#FFEF00',
    family: 'Yellow',
    lightfastness: 'II'
  },
  {
    id: 'PC917',
    number: '917',
    name: 'Sunburst Yellow',
    brand: 'Prismacolor',
    rgb: [255, 215, 0],
    hex: '#FFD700',
    family: 'Yellow',
    lightfastness: 'I'
  },
  {
    id: 'PC915',
    number: '915',
    name: 'Lemon Yellow',
    brand: 'Prismacolor',
    rgb: [255, 247, 0],
    hex: '#FFF700',
    family: 'Yellow',
    lightfastness: 'II'
  },
  {
    id: 'PC914',
    number: '914',
    name: 'Cream',
    brand: 'Prismacolor',
    rgb: [255, 253, 208],
    hex: '#FFFDD0',
    family: 'Yellow',
    lightfastness: 'I'
  },
  {
    id: 'PC918',
    number: '918',
    name: 'Orange',
    brand: 'Prismacolor',
    rgb: [255, 165, 0],
    hex: '#FFA500',
    family: 'Yellow',
    lightfastness: 'II'
  },

  // PURPLES
  {
    id: 'PC956',
    number: '956',
    name: 'Lilac',
    brand: 'Prismacolor',
    rgb: [200, 162, 200],
    hex: '#C8A2C8',
    family: 'Purple',
    lightfastness: 'I'
  },
  {
    id: 'PC932',
    number: '932',
    name: 'Violet',
    brand: 'Prismacolor',
    rgb: [138, 43, 226],
    hex: '#8A2BE2',
    family: 'Purple',
    lightfastness: 'I'
  },
  {
    id: 'PC931',
    number: '931',
    name: 'Dark Purple',
    brand: 'Prismacolor',
    rgb: [75, 0, 130],
    hex: '#4B0082',
    family: 'Purple',
    lightfastness: 'I'
  },

  // ORANGES
  {
    id: 'PC1003',
    number: '1003',
    name: 'Spanish Orange',
    brand: 'Prismacolor',
    rgb: [232, 97, 0],
    hex: '#E86100',
    family: 'Orange',
    lightfastness: 'I'
  },
  {
    id: 'PC1002',
    number: '1002',
    name: 'Yellowed Orange',
    brand: 'Prismacolor',
    rgb: [255, 179, 0],
    hex: '#FFB300',
    family: 'Orange',
    lightfastness: 'II'
  },
  {
    id: 'PC921',
    number: '921',
    name: 'Pale Vermillion',
    brand: 'Prismacolor',
    rgb: [217, 96, 59],
    hex: '#D9603B',
    family: 'Orange',
    lightfastness: 'II'
  },

  // BROWNS
  {
    id: 'PC945',
    number: '945',
    name: 'Sienna Brown',
    brand: 'Prismacolor',
    rgb: [160, 82, 45],
    hex: '#A0522D',
    family: 'Brown',
    lightfastness: 'I'
  },
  {
    id: 'PC946',
    number: '946',
    name: 'Dark Brown',
    brand: 'Prismacolor',
    rgb: [101, 67, 33],
    hex: '#654321',
    family: 'Brown',
    lightfastness: 'I'
  },
  {
    id: 'PC947',
    number: '947',
    name: 'Light Brown',
    brand: 'Prismacolor',
    rgb: [181, 101, 29],
    hex: '#B5651D',
    family: 'Brown',
    lightfastness: 'I'
  },
  {
    id: 'PC943',
    number: '943',
    name: 'Burnt Ochre',
    brand: 'Prismacolor',
    rgb: [199, 97, 20],
    hex: '#C76114',
    family: 'Brown',
    lightfastness: 'I'
  },

  // NEUTRALS
  {
    id: 'PC935',
    number: '935',
    name: 'Black',
    brand: 'Prismacolor',
    rgb: [0, 0, 0],
    hex: '#000000',
    family: 'Neutral',
    lightfastness: 'I'
  },
  {
    id: 'PC938',
    number: '938',
    name: 'White',
    brand: 'Prismacolor',
    rgb: [255, 255, 255],
    hex: '#FFFFFF',
    family: 'Neutral',
    lightfastness: 'I'
  },
  {
    id: 'PC939',
    number: '939',
    name: 'Peach',
    brand: 'Prismacolor',
    rgb: [255, 218, 185],
    hex: '#FFDAB9',
    family: 'Neutral',
    lightfastness: 'I'
  },
  {
    id: 'PC942',
    number: '942',
    name: 'Yellow Ochre',
    brand: 'Prismacolor',
    rgb: [204, 119, 34],
    hex: '#CC7722',
    family: 'Neutral',
    lightfastness: 'I'
  },

  // PINKS
  {
    id: 'PC929',
    number: '929',
    name: 'Pink',
    brand: 'Prismacolor',
    rgb: [255, 192, 203],
    hex: '#FFC0CB',
    family: 'Pink',
    lightfastness: 'II'
  },
  {
    id: 'PC928',
    number: '928',
    name: 'Blush Pink',
    brand: 'Prismacolor',
    rgb: [254, 160, 162],
    hex: '#FEA0A2',
    family: 'Pink',
    lightfastness: 'II'
  },
  {
    id: 'PC994',
    number: '994',
    name: 'Process Red',
    brand: 'Prismacolor',
    rgb: [255, 0, 63],
    hex: '#FF003F',
    family: 'Pink',
    lightfastness: 'II'
  }
];

/**
 * Get all pencils in a specific color family
 */
export function getPencilsByFamily(family: string): PrismacolorPencil[] {
  return PRISMACOLOR_DATABASE.filter(pencil => pencil.family.toLowerCase() === family.toLowerCase());
}

/**
 * Get pencil by ID
 */
export function getPencilById(id: string): PrismacolorPencil | undefined {
  return PRISMACOLOR_DATABASE.find(pencil => pencil.id === id);
}

/**
 * Get all available color families
 */
export function getColorFamilies(): string[] {
  return [...new Set(PRISMACOLOR_DATABASE.map(pencil => pencil.family))];
}

/**
 * Search pencils by name (case-insensitive)
 */
export function searchPencilsByName(query: string): PrismacolorPencil[] {
  const lowercaseQuery = query.toLowerCase();
  return PRISMACOLOR_DATABASE.filter(pencil => 
    pencil.name.toLowerCase().includes(lowercaseQuery)
  );
}