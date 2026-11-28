import { LoyaltyHeader } from "./components/LoyaltyHeader";
import { LoyaltyStatCards } from "./components/LoyaltyStatCards";
import { LoyaltyTabSwitcher } from "./components/LoyaltyTabSwitcher";
import { DashboardTab } from "./components/DashboardTab";
import { TiersTab } from "./components/TiersTab";
import { RewardsTab } from "./components/RewardsTab";
import { SettingsTab } from "./components/SettingsTab";
import { LoyaltyDialogs } from "./components/LoyaltyDialogs";
import { useLoyaltyController } from "./hooks/use-loyalty-controller";

export default function LoyaltyPage() {
  const ctl = useLoyaltyController();

  return (
    <div className="space-y-4 page-enter">
      {}
      <LoyaltyHeader />

      {}
      <LoyaltyStatCards />

      {}
      <LoyaltyTabSwitcher ctl={ctl} />

      {}
      <DashboardTab ctl={ctl} />

      {}
      <TiersTab ctl={ctl} />

      {}
      <RewardsTab ctl={ctl} />

      {}
      <SettingsTab ctl={ctl} />

      {}
      <LoyaltyDialogs ctl={ctl} />
    </div>
  );
}
