import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Store,
  BadgeCheck,
  Globe,
  ChevronRight,
  DollarSign,
  Phone,
  MapPin,
  Mail,
  Save,
} from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import { SettingRow } from "./SettingRow";
import { CURRENCIES } from "../constants";
import type { SettingsController } from "../hooks/use-settings-controller";

export function BusinessFormSection({ ctl }: { ctl: SettingsController }) {
  const {
    updateSettings,
    setShowCountryPicker,
    countrySearchRef,
    currentCountry,
    isOwner,
    form,
    onSubmit,
    businessLabel,
  } = ctl;

  return (
    isOwner && (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {}
          <SectionLabel icon={Store}>Store</SectionLabel>
          <div className="bg-card rounded-2xl border border-border/25 px-4 shadow-sm">
            <SettingRow label="Store Name" icon={Store} iconColor="bg-primary/10">
              <FormField
                control={form.control}
                name="storeName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value || ""}
                        className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3"
                        placeholder="Store name"
                        data-testid="input-store-name"
                      />
                    </FormControl>
                    <FormMessage className="text-right text-[10px]" />
                  </FormItem>
                )}
              />
            </SettingRow>

            {businessLabel && (
              <div className="flex items-center justify-between gap-3 py-3 border-b border-border/20">
                <div className="flex items-start gap-3">
                  <div className="h-7 w-7 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 mt-0.5">
                    <BadgeCheck className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium text-foreground">Business Type</p>
                </div>
                <span className="text-[11px] font-medium bg-secondary px-2.5 py-1 rounded-full text-muted-foreground truncate max-w-[52%] text-right">
                  {businessLabel}
                </span>
              </div>
            )}

            {}
            <button
              type="button"
              data-testid="button-country-picker"
              onClick={() => {
                setShowCountryPicker(true);
                setTimeout(() => countrySearchRef.current?.focus(), 50);
              }}
              className="w-full flex items-center justify-between gap-3 py-3 border-b border-border/20 hover:bg-secondary/30 transition-colors -mx-4 px-4"
            >
              <div className="flex items-start gap-3">
                <div className="h-7 w-7 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Globe className="h-3.5 w-3.5 text-sky-500" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground leading-none">Country</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Sets default currency &amp; timezone
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {currentCountry ? (
                  <span className="text-sm font-medium text-foreground flex items-center gap-1.5">
                    <img
                      src={`https://flagcdn.com/w40/${currentCountry.code.toLowerCase()}.png`}
                      srcSet={`https://flagcdn.com/w80/${currentCountry.code.toLowerCase()}.png 2x`}
                      alt={currentCountry.code}
                      className="w-6 h-4 object-cover rounded-[3px] shrink-0 shadow-sm"
                    />
                    <span>{currentCountry.name}</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-muted-foreground">Not set</span>
                )}
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" />
              </div>
            </button>

            <SettingRow
              label="Tax Rate"
              hint="Applied at checkout"
              icon={DollarSign}
              iconColor="bg-emerald-500/10"
            >
              <FormField
                control={form.control}
                name="taxRate"
                render={({ field }) => (
                  <FormItem>
                    <div className="relative">
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          {...field}
                          value={field.value || "0"}
                          className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-7"
                          data-testid="input-tax-rate"
                        />
                      </FormControl>
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">
                        %
                      </span>
                    </div>
                    <FormMessage className="text-right text-[10px]" />
                  </FormItem>
                )}
              />
            </SettingRow>

            <SettingRow
              label="Currency"
              hint="Symbol on receipts & reports"
              icon={DollarSign}
              iconColor="bg-amber-500/10"
            >
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <Select value={field.value || "₱"} onValueChange={field.onChange}>
                      <SelectTrigger
                        className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right"
                        data-testid="select-currency"
                      >
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {CURRENCIES.map((c) => (
                          <SelectItem key={c.code} value={c.code} className="text-sm">
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </SettingRow>
          </div>

          {}
          <SectionLabel icon={Phone}>Contact</SectionLabel>
          <div className="bg-card rounded-2xl border border-border/25 px-4 shadow-sm">
            <SettingRow label="Address" icon={MapPin} iconColor="bg-rose-500/10">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value || ""}
                        className="text-sm rounded-lg bg-secondary/60 border-none resize-none text-right min-h-[56px] py-1.5 pr-3"
                        rows={2}
                        placeholder="Store address"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </SettingRow>

            <SettingRow label="Phone" icon={Phone} iconColor="bg-sky-500/10">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value || ""}
                        className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3"
                        placeholder="+63 912 345 6789"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </SettingRow>

            <SettingRow label="Email" icon={Mail} iconColor="bg-violet-500/10">
              <FormField
                control={form.control}
                name="emailContact"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="email"
                        {...field}
                        value={field.value || ""}
                        className="h-8 text-sm rounded-lg bg-secondary/60 border-none text-right pr-3"
                        placeholder="hello@store.com"
                      />
                    </FormControl>
                    <FormMessage className="text-right text-[10px]" />
                  </FormItem>
                )}
              />
            </SettingRow>
          </div>

          <Button
            type="submit"
            className="w-full h-11 rounded-xl font-semibold mt-3 bg-primary text-white shadow-md shadow-primary/20 hover:opacity-90 transition-all"
            disabled={updateSettings.isPending}
            data-testid="button-save-settings"
          >
            {updateSettings.isPending ? (
              "Saving…"
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" /> Save Changes
              </>
            )}
          </Button>
        </form>
      </Form>
    )
  );
}
