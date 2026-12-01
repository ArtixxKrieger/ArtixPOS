import type { IProductRepository } from "../../../domain/repositories/IProductRepository";

export class DeductStockForSaleUseCase {
  constructor(private readonly products: IProductRepository) {}

  async execute(userId: string, items: { productId?: number; id?: number; quantity?: number }[]): Promise<void> {
    await this.products.deductProductStockForSale(userId, items);
  }
}
