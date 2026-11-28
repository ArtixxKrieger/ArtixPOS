import { OpenShiftSummary } from "./components/OpenShiftSummary";
import { ClosedShiftsCard } from "./components/ClosedShiftsCard";
import { EmptyShiftsState } from "./components/EmptyShiftsState";
import { OpenShiftDialog } from "./components/OpenShiftDialog";
import { CloseShiftDialog } from "./components/CloseShiftDialog";
import { AdjustCashDialog } from "./components/AdjustCashDialog";
import { ZReportDialog } from "./components/ZReportDialog";
import { useShiftsController } from "./hooks/use-shifts-controller";

export default function Shifts() {
  const ctl = useShiftsController();

  return (
    <div className="space-y-4 page-enter pb-6">
      {}
      <OpenShiftSummary ctl={ctl} />

      {}
      <ClosedShiftsCard ctl={ctl} />

      <EmptyShiftsState ctl={ctl} />

      {}
      <OpenShiftDialog ctl={ctl} />

      {}
      <CloseShiftDialog ctl={ctl} />

      {}
      <AdjustCashDialog ctl={ctl} />

      {}
      <ZReportDialog ctl={ctl} />
    </div>
  );
}
