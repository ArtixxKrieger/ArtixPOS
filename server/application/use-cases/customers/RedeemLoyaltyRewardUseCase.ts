import type { ICustomerRepository } from "../../../domain/repositories/ICustomerRepository";
import type { Customer, LoyaltyReward, LoyaltyPointsLog } from "@shared/schema";

export interface RedeemLoyaltyRewardResult {
  customer: Customer;
  reward: LoyaltyReward;
  log: LoyaltyPointsLog;
}

export class RedeemLoyaltyRewardUseCase {
  constructor(private readonly customers: ICustomerRepository) {}

  async execute(
    customerId: number,
    rewardId: number,
    userId: string,
  ): Promise<RedeemLoyaltyRewardResult | null> {
    return this.customers.redeemLoyaltyReward(customerId, rewardId, userId);
  }
}
