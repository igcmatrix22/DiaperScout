export interface ProductResult {
  id: string;
  title: string;
  price: number;
  currency: string;
  storeName: string;
  link: string;
  imageUrl?: string;
  brand?: string;
  size?: string;
  model?: string;
  quantity?: string;
  availability?: 'in stock' | 'out of stock' | 'preorder' | 'unknown';
  condition?: 'new' | 'refurbished' | 'used';
  
  // Novos campos de verificação
  verificationStatus: 'verified' | 'failed' | 'pending';
  verificationLog: string; // Explicação técnica do resultado da verificação
  sourceTitle?: string;
}

export interface UserProfile {
  region: string;
  currency: string;
}

export interface SearchCriteria {
  brands: string[];
  sizes: string[];
  types: string[];
}

export enum SortOption {
  PRICE_ASC = 'PRICE_ASC',
  PRICE_DESC = 'PRICE_DESC',
}