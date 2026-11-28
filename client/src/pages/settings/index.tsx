import { useSettingsController } from "./hooks/use-settings-controller";
import { AppearanceSection } from "./components/AppearanceSection";
import { LanguagePickerDialog } from "./components/LanguagePickerDialog";
import { CountryPickerDialog } from "./components/CountryPickerDialog";
import { BusinessFormSection } from "./components/BusinessFormSection";
import { PosSetupSection } from "./components/PosSetupSection";
import { SubscriptionSection } from "./components/SubscriptionSection";
import { NotificationsSection } from "./components/NotificationsSection";
import { AccountSection } from "./components/AccountSection";
import { ActiveSessionsSheet } from "./components/ActiveSessionsSheet";
import { HelpSheet } from "./components/HelpSheet";
import { DeleteAccountDialog } from "./components/DeleteAccountDialog";

export default function SettingsPage() {
  const ctl = useSettingsController();

  return (
    <div className="page-enter space-y-0.5">
      <AppearanceSection ctl={ctl} />
      <LanguagePickerDialog ctl={ctl} />
      <CountryPickerDialog ctl={ctl} />
      <BusinessFormSection ctl={ctl} />
      <PosSetupSection ctl={ctl} />
      <SubscriptionSection ctl={ctl} />
      <NotificationsSection ctl={ctl} />
      <AccountSection ctl={ctl} />
      <p className="text-center text-[10px] text-muted-foreground/40 pt-2 pb-4">
        ArtixPOS · Business OS
        {import.meta.env.PROD ? ` · ${__APP_BUILD__}` : ""}
      </p>
      <ActiveSessionsSheet ctl={ctl} />
      <HelpSheet ctl={ctl} />
      <DeleteAccountDialog ctl={ctl} />
    </div>
  );
}
