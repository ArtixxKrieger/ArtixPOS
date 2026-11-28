export interface SizeItem {
  name: string;
  price: string;
}

export interface CsvRow {
  name: string;
  category?: string;
  price?: string;
  sku?: string;
  barcode?: string;
  taxRate?: string;
  trackStock?: boolean;
  stock?: number;
  lowStockThreshold?: number;
}

export interface ImportResult {
  created: number;
  updated: number;
  errors: number;
  errorList: string[];
}

export interface RecipeItem {
  ingredientId: number;
  quantity: string;
}

export interface ProductFormData {
  name: string;
  price: string;
  category: string;
  sku: string;
  barcode: string;
  taxRate: string;
  trackStock: boolean;
  stock: number | null;
  lowStockThreshold: number | null;
  sizes: SizeItem[];
  recipeItems: RecipeItem[];
  expiryDate: string;
  batchNumber: string;
  requiresPrescription: boolean;
  genericName: string;
}
