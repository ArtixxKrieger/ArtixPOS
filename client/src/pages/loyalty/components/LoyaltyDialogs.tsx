import { RewardFormDialog } from "./RewardFormDialog";
import { TierFormDialog } from "./TierFormDialog";
import type { LoyaltyController } from "../hooks/use-loyalty-controller";

export function LoyaltyDialogs({ ctl }: { ctl: LoyaltyController }) {
  const {
    tierDialog,
    setTierDialog,
    rewardDialog,
    setRewardDialog,
    products,
    handleTierSave,
    handleRewardSave,
  } = ctl;

  return (
    <>
      <TierFormDialog
        open={tierDialog.open}
        onClose={() => setTierDialog({ open: false })}
        initial={tierDialog.tier}
        onSave={handleTierSave}
      />
      {}
      <RewardFormDialog
        open={rewardDialog.open}
        onClose={() => setRewardDialog({ open: false })}
        initial={rewardDialog.reward}
        onSave={handleRewardSave}
        products={products}
      />
    </>
  );
}
