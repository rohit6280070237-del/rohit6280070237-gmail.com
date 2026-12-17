export type CollectionCategory =
  | 'All'
  | 'Oversized'
  | 'Tanks'
  | 'T-Shirts'
  | 'Hoodies'
  | 'Shirts'
  | 'Bottoms';

export type FitAudience = 'All' | 'Men' | 'Women' | 'Unisex';

export interface ColorOption {
  name: string;
  hex: string;
}

export type GarmentIllustrationType =
  | 'hoodie'
  | 'tee'
  | 'tank'
  | 'shirt'
  | 'pants'
  | 'print-tee';

export interface Article {
  id: string;
  sku: string;
  name: string;
  japaneseSub: string;
  category: Exclude<CollectionCategory, 'All'>;
  tags: Array<'Oversized' | 'New Arrival' | 'Best Seller' | 'Trendy Print'>;
  fit: Exclude<FitAudience, 'All'>;
  price: number;
  fabricWeight: string;
  material: string;
  description: string;
  printNote: string;
  image?: string;
  illustrationType: GarmentIllustrationType;
  colors: ColorOption[];
  sizes: string[];
}

export interface CartItem {
  articleId: string;
  name: string;
  sku: string;
  price: number;
  size: string;
  color: ColorOption;
  quantity: number;
  image?: string;
  illustrationType: GarmentIllustrationType;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'COD' | 'Card';
  customerName: string;
  phone: string;
  address: string;
  postalCode: string;
  status: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  memberSince: string;
  tier: string;
}
