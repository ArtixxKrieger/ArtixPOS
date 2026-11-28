export type WasteEntry = {
  id: number;
  itemName: string;
  quantity: string;
  unit: string | null;
  reason: string;
  costImpact: string;
  note: string | null;
  createdAt: string;
  productId: number | null;
  ingredientId: number | null;
};

export type Transfer = {
  id: number;
  fromBranchId: number | null;
  toBranchId: number | null;
  status: string;
  notes: string | null;
  createdAt: string;
  items: {
    id: number;
    productId: number;
    productName: string;
    quantity: number;
    note: string | null;
  }[];
};

export type ReorderSuggestion = {
  productId: number;
  productName: string;
  currentStock: number;
  lowStockThreshold: number;
  soldLast30Days: number;
  avgDailySales: number;
  daysOfStockLeft: number;
  suggestedOrderQty: number;
  preferredSupplierId: number | null;
  preferredSupplierName: string | null;
  unitCost: string | null;
};

export type Product = {
  id: number;
  name: string;
  stock: number | null;
  trackStock: boolean;
  lowStockThreshold: number | null;
  price: string;
};

export type Ingredient = {
  id: number;
  name: string;
  unit: string;
  stockQty: string;
  lowStockThreshold: string | null;
  costPerUnit: string;
};

export type Tab = "overview" | "waste" | "transfers" | "reorder";
