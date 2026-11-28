import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { COUNTRY_LIST } from "@/lib/locale-detect";
import { Globe, Search, Check } from "lucide-react";
import type { SettingsController } from "../hooks/use-settings-controller";

export function CountryPickerDialog({ ctl }: { ctl: SettingsController }) {
  const {
    showCountryPicker,
    setShowCountryPicker,
    countrySearch,
    setCountrySearch,
    countrySearchRef,
    currentCountry,
    setCurrentCountry,
    form,
  } = ctl;

  return (
    <Dialog
      open={showCountryPicker}
      onOpenChange={(open) => {
        setShowCountryPicker(open);
        if (!open) setCountrySearch("");
      }}
    >
      <DialogContent className="sm:max-w-[420px] max-w-[calc(100vw-32px)] rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-sky-500/10 flex items-center justify-center">
              <Globe className="h-5 w-5 text-sky-500" />
            </div>
            <DialogTitle className="text-lg font-black">Select Country</DialogTitle>
          </div>
        </DialogHeader>
        <div className="px-4 pb-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 pointer-events-none" />
            <input
              ref={countrySearchRef}
              type="text"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              placeholder="Search country..."
              data-testid="input-country-search"
              className="w-full h-10 pl-10 pr-4 rounded-2xl bg-secondary/60 border border-border/30 text-sm outline-none focus:border-primary/40 focus:bg-secondary/80 transition-all placeholder:text-muted-foreground/40 font-medium"
            />
          </div>
        </div>
        <div className="overflow-y-auto px-4 pb-6 space-y-1.5">
          {(() => {
            const q = countrySearch.toLowerCase();
            const filtered = COUNTRY_LIST.filter(
              (c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q),
            );
            if (filtered.length === 0)
              return (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground/50 gap-2">
                  <Globe className="h-8 w-8" strokeWidth={1.2} />
                  <p className="text-sm font-medium">No countries found</p>
                </div>
              );
            return filtered.map((c) => {
              const isSelected = currentCountry?.code === c.code;
              return (
                <button
                  key={c.code}
                  data-testid={`button-country-${c.code}`}
                  onClick={() => {
                    setCurrentCountry(c);

                    form.setValue("currency", c.currency);
                    setShowCountryPicker(false);
                    setCountrySearch("");
                  }}
                  className={[
                    "w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl border transition-all text-left",
                    isSelected
                      ? "bg-primary/8 border-primary/30 shadow-sm shadow-primary/10"
                      : "bg-secondary/40 border-transparent hover:bg-secondary/70 hover:border-border/30 active:scale-[0.99]",
                  ].join(" ")}
                >
                  <img
                    src={`https://flagcdn.com/w40/${c.code.toLowerCase()}.png`}
                    srcSet={`https://flagcdn.com/w80/${c.code.toLowerCase()}.png 2x`}
                    alt={c.code}
                    className="w-7 h-5 object-cover rounded-[3px] shrink-0 shadow-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={[
                        "text-sm font-semibold leading-none",
                        isSelected ? "text-primary" : "text-foreground",
                      ].join(" ")}
                    >
                      {c.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {c.currency} · {c.phonePrefix} · {c.timezone}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Check className="h-3 w-3 text-white" strokeWidth={3} />
                    </div>
                  )}
                </button>
              );
            });
          })()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
