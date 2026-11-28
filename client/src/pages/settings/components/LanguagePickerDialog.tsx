import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SUPPORTED_LANGUAGES } from "@/i18n";
import { Globe, Check } from "lucide-react";
import { LANG_COUNTRY } from "../constants";
import type { SettingsController } from "../hooks/use-settings-controller";

export function LanguagePickerDialog({ ctl }: { ctl: SettingsController }) {
  const {
    t,
    currentLang,
    showLangPicker,
    setShowLangPicker,
    langSearch,
    setLangSearch,
    handleLanguageChange,
  } = ctl;

  return (
    <Dialog
      open={showLangPicker}
      onOpenChange={(open) => {
        setShowLangPicker(open);
        if (!open) setLangSearch("");
      }}
    >
      <DialogContent className="sm:max-w-[420px] max-w-[calc(100vw-32px)] rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Globe className="h-5 w-5 text-primary" />
            </div>
            <DialogTitle className="text-lg font-black">{t("settings.chooseLanguage")}</DialogTitle>
          </div>
        </DialogHeader>
        <div className="px-4 pb-3 shrink-0">
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 pointer-events-none" />
            <input
              type="text"
              value={langSearch}
              onChange={(e) => setLangSearch(e.target.value)}
              placeholder="Search language..."
              data-testid="input-language-search"
              className="w-full h-10 pl-10 pr-4 rounded-2xl bg-secondary/60 border border-border/30 text-sm outline-none focus:border-primary/40 focus:bg-secondary/80 transition-all placeholder:text-muted-foreground/40 font-medium"
            />
          </div>
        </div>
        <div className="overflow-y-auto px-4 pb-6 space-y-1.5">
          {(() => {
            const q = langSearch.toLowerCase();
            const filtered = SUPPORTED_LANGUAGES.filter(
              (lang) =>
                !q ||
                lang.name.toLowerCase().includes(q) ||
                lang.nativeName.toLowerCase().includes(q) ||
                lang.code.includes(q),
            );
            if (filtered.length === 0)
              return (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground/50 gap-2">
                  <Globe className="h-8 w-8" strokeWidth={1.2} />
                  <p className="text-sm font-medium">No languages found</p>
                </div>
              );
            return filtered.map((lang) => {
              const isSelected = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  data-testid={`button-lang-${lang.code}`}
                  onClick={() => {
                    handleLanguageChange(lang.code);
                    setShowLangPicker(false);
                    setLangSearch("");
                  }}
                  className={[
                    "w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl border transition-all text-left",
                    isSelected
                      ? "bg-primary/8 border-primary/30 shadow-sm shadow-primary/10"
                      : "bg-secondary/40 border-transparent hover:bg-secondary/70 hover:border-border/30 active:scale-[0.99]",
                  ].join(" ")}
                >
                  <img
                    src={`https://flagcdn.com/w20/${LANG_COUNTRY[lang.code] ?? "un"}.png`}
                    srcSet={`https://flagcdn.com/w40/${LANG_COUNTRY[lang.code] ?? "un"}.png 2x`}
                    alt=""
                    className="rounded-sm object-cover shrink-0"
                    style={{ width: "24px", height: "18px" }}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={[
                        "text-sm font-semibold leading-none",
                        isSelected ? "text-primary" : "text-foreground",
                      ].join(" ")}
                    >
                      {lang.nativeName}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{lang.name}</p>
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
