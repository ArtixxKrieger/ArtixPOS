import type { IInventoryRepository } from "../../../domain/repositories/IInventoryRepository";

export type TransferStatus = "in_transit" | "received" | "rejected";

export class UpdateStockTransferStatusUseCase {
  constructor(private readonly inventory: IInventoryRepository) {}

  async execute(id: number, userId: string, status: TransferStatus): Promise<void> {
    await this.inventory.updateStockTransferStatus(id, userId, status);
  }
}
