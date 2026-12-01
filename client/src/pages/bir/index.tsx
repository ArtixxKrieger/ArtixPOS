import { BirHeader } from "./components/BirHeader";
import { BusinessInfoSection } from "./components/BusinessInfoSection";
import { PeriodSelectorSection } from "./components/PeriodSelectorSection";
import { XReportSection } from "./components/XReportSection";
import { MonthlyReportsSection } from "./components/MonthlyReportsSection";
import { ZArchiveSection } from "./components/ZArchiveSection";
import { OrGapSection } from "./components/OrGapSection";
import { NextStepsSection } from "./components/NextStepsSection";
import { Form2550MSection } from "./components/Form2550MSection";
import { useBirController } from "./hooks/use-bir-controller";

export default function BIRPage() {
  const ctl = useBirController();

  return (
    <div className="space-y-5 page-enter pb-8">
      {}
      <BirHeader ctl={ctl} />

      {}
      <BusinessInfoSection ctl={ctl} />

      {}
      <PeriodSelectorSection />

      { }
      <XReportSection ctl={ctl} />

      { }
      <MonthlyReportsSection ctl={ctl} />

      { }
      <ZArchiveSection ctl={ctl} />

      { }
      <OrGapSection ctl={ctl} />

      { }
      <NextStepsSection ctl={ctl} />

      {}
      <Form2550MSection ctl={ctl} />
    </div>
  );
}
