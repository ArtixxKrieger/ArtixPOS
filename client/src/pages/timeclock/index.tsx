import { TimeClockHeader } from "./components/TimeClockHeader";
import { PinClockOutButton } from "./components/PinClockOutButton";
import { TabSwitcher } from "./components/TabSwitcher";
import { MeTab } from "./components/MeTab";
import { TeamTab } from "./components/TeamTab";
import { ClockInDialog } from "./components/ClockInDialog";
import { ClockOutDialog } from "./components/ClockOutDialog";
import { EditLogDialog } from "./components/EditLogDialog";
import { DeleteLogDialog } from "./components/DeleteLogDialog";
import { ManualEntryDialog } from "./components/ManualEntryDialog";
import { useTimeClockController } from "./hooks/use-timeclock-controller";

export default function TimeClockPage() {
  const ctl = useTimeClockController();

  return (
    <div className="space-y-5 pb-8">
      {}
      <TimeClockHeader ctl={ctl} />

      {}
      <PinClockOutButton ctl={ctl} />

      {}
      <TabSwitcher ctl={ctl} />

      {}
      <MeTab ctl={ctl} />

      {}
      <TeamTab ctl={ctl} />

      {}
      <ClockInDialog ctl={ctl} />

      {}
      <ClockOutDialog ctl={ctl} />

      {}
      <EditLogDialog ctl={ctl} />

      {}
      <DeleteLogDialog ctl={ctl} />

      {}
      <ManualEntryDialog ctl={ctl} />
    </div>
  );
}
