export interface Product {
  id?: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  reorderLevel: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InventoryStats {
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalUnits: number;
  inventoryValue: number;
}

export interface StockAdjustment {
  type: 'IN' | 'OUT';
  quantity: number;
  note: string;
}
