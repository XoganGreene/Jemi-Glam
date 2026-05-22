import { Product } from './types';

export const PRODUCTS: Product[] = [
  // ladies' wear
  {
    id: 'w1',
    name: 'Silk Evening Slip',
    description: '100% mulberry silk gown with a delicate cowl neckline.',
    price: 45000,
    originalPrice: 80000,
    category: 'Wear',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1000&auto=format&fit=crop',
    isJemiChoice: true
  },
  {
    id: 'w2',
    name: 'Cashmere Lounge Set',
    description: 'Ultra-soft two-piece set for refined comfort at home.',
    price: 48000,
    originalPrice: 95000,
    category: 'Wear',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 'w3',
    name: 'Tailored Linen Blazer',
    description: 'Structured fit in breathable Italian linen.',
    price: 35000,
    originalPrice: 70000,
    category: 'Wear',
    image: 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?q=80&w=1000&auto=format&fit=crop'
  },
  // lip gloss
  {
    id: 'g1',
    name: 'Crystal Shimmer Gloss',
    description: 'Non-sticky high-shine formula with hyaluronic acid.',
    price: 25000,
    originalPrice: 40000,
    category: 'Gloss',
    image: 'https://images.unsplash.com/photo-1599305090598-fe179d501227?q=80&w=1000&auto=format&fit=crop',
    isJemiChoice: true
  },
  {
    id: 'g2',
    name: 'Velvet Rose Tint',
    description: 'A delicate flush of color with a satin-matte finish.',
    price: 22000,
    originalPrice: 35000,
    category: 'Gloss',
    image: 'https://images.unsplash.com/photo-1527203561188-dae1bc1a417f?q=80&w=1000&auto=format&fit=crop'
  },
  // skincare
  {
    id: 's1',
    name: 'Midnight Bloom Serum',
    description: 'Concentrated botanicals for intense overnight repair.',
    price: 32000,
    originalPrice: 65000,
    category: 'Skincare',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=1000&auto=format&fit=crop',
    isJemiChoice: true
  },
  {
    id: 's2',
    name: 'Cloud Hydration Cream',
    description: 'Weightless whipped moisture for sensitive skin.',
    price: 50000,
    originalPrice: 85000,
    category: 'Skincare',
    image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: 's3',
    name: 'Gold Glow Oil',
    description: 'Infused with real 24k gold flakes for instant radiance.',
    price: 49000,
    originalPrice: 88000,
    category: 'Skincare',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=1000&auto=format&fit=crop'
  }
];
