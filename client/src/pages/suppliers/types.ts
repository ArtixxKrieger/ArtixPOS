export interface SupplierForm {
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

export interface SupplierStats {
  totalOrders: number;
  totalSpent: number;
  pendingAmount: number;
  lastOrderAt: string | null;
}

export interface SupplierProductRow {
  id: number;
  supplierId: number;
  productId: number;
  unitCost: string;
  minOrderQty: number;
  leadDays: number | null;
  productName: string;
  productSku: string | null;
  currentStock: number | null;
}
