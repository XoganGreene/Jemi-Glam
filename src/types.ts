export type Category = 'Wear' | 'Gloss' | 'Skincare';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: Category;
  image: string;
  isJemiChoice?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}
