import type { IInventoryRepository } from "../../../domain/repositories/IInventoryRepository";

export interface RecipeItem {
  ingredientId: number;
  quantity: string;
}

export class SetRecipeUseCase {
  constructor(private readonly inventory: IInventoryRepository) {}

  async execute(productId: number, userId: string, items: RecipeItem[]): Promise<void> {
    await this.inventory.setRecipeForProduct(productId, userId, items);
  }
}
