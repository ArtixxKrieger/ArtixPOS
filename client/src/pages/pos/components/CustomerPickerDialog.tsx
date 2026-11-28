import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import type { PosController } from "../hooks/use-pos-controller";

export function CustomerPickerDialog({ ctl }: { ctl: PosController }) {
  const {
    t,
    setSelectedCustomer,
    customerSearch,
    setCustomerSearch,
    showCustomerPicker,
    setShowCustomerPicker,
    filteredCustomers,
  } = ctl;

  return (
    <Dialog open={showCustomerPicker} onOpenChange={setShowCustomerPicker}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("pos.selectCustomer")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
            <Input
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder={t("pos.searchCustomer")}
              className="pl-9 h-10 rounded-xl"
              data-testid="input-customer-search"
            />
          </div>
          {filteredCustomers.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-6">{t("pos.noCustomers")}</p>
          ) : (
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {filteredCustomers.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedCustomer(c);
                    setShowCustomerPicker(false);
                    setCustomerSearch("");
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors text-left"
                  data-testid={`customer-option-${c.id}`}
                >
                  <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-primary">
                      {c.name[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.phone || c.email || t("pos.noContactInfo")}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
