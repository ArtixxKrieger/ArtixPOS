import type { IInventoryRepository } from "../../../domain/repositories/IInventoryRepository";
import type { StockTransfer, StockTransferItem } from "@shared/schema";

export interface CreateStockTransferInput {
  fromBranchId?: number | null;
  toBranchId?: number | null;
  notes?: string;
  items: { productId: number; productName: string; quantity: number; note?: string }[];
}

export class CreateStockTransferUseCase {
  constructor(private readonly inventory: IInventoryRepository) {}

  async execute(
    userId: string,
    input: CreateStockTransferInput,
  ): Promise<StockTransfer & { items: StockTransferItem[] }> {
    if (!input.items || input.items.length === 0) {
      throw new Error("Stock transfer must contain at least one item");
    }
    return this.inventory.createStockTransfer(userId, input);
  }
}
