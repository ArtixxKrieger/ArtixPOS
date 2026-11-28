import { SUPPORTED_LANGUAGES } from "@/i18n";
import { Palette, Sun, Moon, Monitor, Globe, ChevronRight } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import { LANG_COUNTRY } from "../constants";
import type { SettingsController } from "../hooks/use-settings-controller";

export function AppearanceSection({ ctl }: { ctl: SettingsController }) {
  const { t, currentLang, setShowLangPicker, themeMode, applyTheme } = ctl;

  return (
    <>
      <SectionLabel icon={Palette}>Appearance</SectionLabel>
      <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
        {}
        <div className="px-4 py-3.5 border-b border-border/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-7 w-7 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
              <Palette className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Choose how the interface looks
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-secondary/50 rounded-xl p-1">
            {[
              { mode: "light" as const, icon: Sun, label: "Light" },
              { mode: "dark" as const, icon: Moon, label: "Dark" },
              { mode: "system" as const, icon: Monitor, label: "System" },
            ].map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => applyTheme(mode)}
                data-testid={`button-theme-${mode}`}
                className={[
                  "flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all",
                  themeMode === mode
                    ? "bg-card shadow-sm text-foreground border border-border/30"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {}
        <button
          onClick={() => setShowLangPicker(true)}
          data-testid="button-language-picker"
          className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-secondary/40 transition-colors active:bg-secondary/60"
        >
          <div className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Globe className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground leading-none">
                {t("settings.chooseLanguage")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                {LANG_COUNTRY[currentLang] && (
                  <img
                    src={`https://flagcdn.com/w20/${LANG_COUNTRY[currentLang]}.png`}
                    srcSet={`https://flagcdn.com/w40/${LANG_COUNTRY[currentLang]}.png 2x`}
                    alt=""
                    className="rounded-sm object-cover shrink-0"
                    style={{ width: "16px", height: "12px" }}
                  />
                )}
                {SUPPORTED_LANGUAGES.find((l) => l.code === currentLang)?.nativeName}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        </button>
      </div>
      );
    </>
  );
}
