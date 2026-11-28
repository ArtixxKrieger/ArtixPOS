import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  type Branch,
  useCreateBranch,
  useUpdateBranch,
  useSeedBranch,
  type BranchSeedTemplate,
  fetchBranchSeedTemplate,
} from "@/hooks/use-admin";
import { type CountryData, COUNTRY_LIST } from "@/lib/locale-detect";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sparkles,
  MapPin,
  Phone,
  Mail,
  Globe,
  Info,
  Search,
  Check,
  Clock,
  Percent,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { type BranchForm, branchEditSchema, branchSchema } from "../branch-schema";
import { ColorPicker } from "../components/ColorPicker";
import { ColorPreview } from "../components/ColorPreview";
import { OpeningHoursEditor } from "../components/OpeningHoursEditor";
import {
  BRANCH_COLORS,
  BUSINESS_SUBTYPES,
  BUSINESS_TYPES,
  DEFAULT_OPENING_HOURS,
  TIMEZONES,
} from "../constants";

export function BranchFormDialog({
  open,
  onClose,
  branch,
}: {
  open: boolean;
  onClose: () => void;
  branch?: Branch;
}) {
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const seedBranch = useSeedBranch();

  const [step, setStep] = useState<"form" | "seed">("form");
  const [activeTab, setActiveTab] = useState("basic");
  const [createdBranch, setCreatedBranch] = useState<Branch | null>(null);
  const [seedTemplate, setSeedTemplate] = useState<BranchSeedTemplate | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [branchCountry, setBranchCountry] = useState<CountryData | null>(null);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const countrySearchRef = useRef<HTMLInputElement>(null);

  const isEditing = !!branch;

  // Two schemas share one form: the edit variant makes businessType optional, so the
  // resolver union collapses to a single shape here rather than branching the form type.
  const resolver = zodResolver(isEditing ? branchEditSchema : branchSchema) as unknown as Resolver<
    BranchForm,
    unknown,
    BranchForm
  >;

  const form = useForm<BranchForm>({
    resolver,
    defaultValues: {
      name: branch?.name ?? "",
      address: branch?.address ?? "",
      phone: branch?.phone ?? "",
      email: branch?.email ?? "",
      website: branch?.website ?? "",
      description: branch?.description ?? "",
      color: branch?.color ?? BRANCH_COLORS[0],
      timezone: branch?.timezone ?? "",
      taxRate: branch?.taxRate ?? "",
      openingHours: (branch?.openingHours as any) ?? DEFAULT_OPENING_HOURS,
      isActive: branch?.isActive ?? true,
      businessType: branch?.businessType ?? "",
      businessSubType: branch?.businessSubType ?? "",
    },
  });
  const selectedType = form.watch("businessType");
  const watchedColor = form.watch("color");
  const watchedName = form.watch("name");
  const subtypeOptions = BUSINESS_SUBTYPES[selectedType] ?? [];

  useEffect(() => {
    if (open && branch) {
      form.reset({
        name: branch.name ?? "",
        address: branch.address ?? "",
        phone: branch.phone ?? "",
        email: branch.email ?? "",
        website: branch.website ?? "",
        description: branch.description ?? "",
        color: branch.color ?? BRANCH_COLORS[0],
        timezone: branch.timezone ?? "",
        taxRate: branch.taxRate ?? "",
        openingHours: (branch.openingHours as any) ?? DEFAULT_OPENING_HOURS,
        isActive: branch.isActive ?? true,
        businessType: branch.businessType ?? "",
        businessSubType: branch.businessSubType ?? "",
      });

      if (branch.timezone) {
        const match = COUNTRY_LIST.find((c) => c.timezone === branch.timezone);
        setBranchCountry(match ?? null);
      }
    }
    if (!open) {
      setStep("form");
      setActiveTab("basic");
      setCreatedBranch(null);
      setSeedTemplate(null);
      setBranchCountry(null);
      setCountrySearch("");
    }
  }, [open, branch]);

  function handleClose() {
    form.reset();
    setStep("form");
    setActiveTab("basic");
    setCreatedBranch(null);
    setSeedTemplate(null);
    onClose();
  }

  async function onSubmit(values: BranchForm) {
    try {
      const payload = {
        name: values.name,
        address: values.address || null,
        phone: values.phone || null,
        email: values.email || null,
        website: values.website || null,
        description: values.description || null,
        color: values.color || null,
        timezone: values.timezone || null,
        taxRate: values.taxRate || null,
        openingHours: values.openingHours || null,
        isActive: values.isActive,
        businessType: values.businessType,
        businessSubType: values.businessSubType || null,
      };
      if (isEditing) {
        await updateBranch.mutateAsync({ id: branch.id, ...(payload as any) });
        handleClose();
        return;
      }
      const newBranch = await createBranch.mutateAsync(payload as any);
      setCreatedBranch(newBranch);
      setLoadingTemplate(true);
      try {
        const tpl = await fetchBranchSeedTemplate(newBranch.id);
        setSeedTemplate(tpl);
        if (tpl.available) setStep("seed");
        else handleClose();
      } catch {
        handleClose();
      } finally {
        setLoadingTemplate(false);
      }
    } catch (err: any) {}
  }

  async function handleSeed() {
    if (!createdBranch) return;
    try {
      const result = await seedBranch.mutateAsync({ branchId: createdBranch.id });
      handleClose();
    } catch (err: any) {}
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === "seed" ? "Set up your branch" : isEditing ? "Edit Branch" : "Create Branch"}
          </DialogTitle>
        </DialogHeader>

        {step === "seed" && createdBranch && seedTemplate?.available ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 p-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm" data-testid="text-seed-template-label">
                  {seedTemplate.label}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{seedTemplate.description}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    {seedTemplate.itemCount} items
                  </span>
                  {(seedTemplate.tableCount ?? 0) > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      {seedTemplate.tableCount} tables
                    </span>
                  )}
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Pre-load <span className="font-semibold text-foreground">{createdBranch.name}</span>{" "}
              with a starter catalog so you can start selling right away.
            </p>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={handleClose}
                disabled={seedBranch.isPending}
                data-testid="button-skip-seed"
              >
                Skip for now
              </Button>
              <Button
                type="button"
                onClick={handleSeed}
                disabled={seedBranch.isPending}
                data-testid="button-confirm-seed"
              >
                {seedBranch.isPending ? (
                  "Adding…"
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Add catalog
                  </>
                )}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full grid grid-cols-4 h-9">
                  <TabsTrigger value="basic" className="text-xs" data-testid="tab-branch-basic">
                    Basic
                  </TabsTrigger>
                  <TabsTrigger value="details" className="text-xs" data-testid="tab-branch-details">
                    Details
                  </TabsTrigger>
                  <TabsTrigger value="hours" className="text-xs" data-testid="tab-branch-hours">
                    Hours
                  </TabsTrigger>
                  <TabsTrigger
                    value="settings"
                    className="text-xs"
                    data-testid="tab-branch-settings"
                  >
                    Settings
                  </TabsTrigger>
                </TabsList>

                {}
                <TabsContent value="basic" className="space-y-3 mt-3">
                  {}
                  <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Branch Color</FormLabel>
                        <FormControl>
                          <ColorPicker
                            value={field.value ?? BRANCH_COLORS[0]}
                            onChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {}
                  <ColorPreview color={watchedColor ?? BRANCH_COLORS[0]} name={watchedName ?? ""} />

                  {!isEditing && (
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Branch Name</FormLabel>
                          <FormControl>
                            <Input
                              data-testid="input-branch-name"
                              placeholder="Main Branch"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {!isEditing && (
                    <FormField
                      control={form.control}
                      name="businessType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Type</FormLabel>
                          <Select
                            value={field.value ?? ""}
                            onValueChange={(v) => {
                              field.onChange(v);
                              form.setValue("businessSubType", "");
                            }}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-branch-business-type">
                                <SelectValue placeholder="What kind of business?" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {BUSINESS_TYPES.map((t) => (
                                <SelectItem
                                  key={t.value}
                                  value={t.value}
                                  data-testid={`option-business-type-${t.value}`}
                                >
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {!isEditing && subtypeOptions.length > 0 && (
                    <FormField
                      control={form.control}
                      name="businessSubType"
                      render={({ field }) => (
                        <FormItem className="rounded-2xl border border-border/40 bg-secondary/30 p-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-3.5 w-3.5 text-primary" />
                            <FormLabel className="text-xs font-bold uppercase tracking-wider text-primary">
                              What kind of{" "}
                              {BUSINESS_TYPES.find(
                                (t) => t.value === selectedType,
                              )?.label.toLowerCase()}
                              ?
                            </FormLabel>
                          </div>
                          <Select value={field.value ?? ""} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger data-testid="select-branch-business-subtype">
                                <SelectValue placeholder="Pick a type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {subtypeOptions.map((t) => (
                                <SelectItem
                                  key={t.value}
                                  value={t.value}
                                  data-testid={`option-business-subtype-${t.value}`}
                                >
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-3 rounded-xl bg-secondary/40 border border-border/30 p-3">
                        <div className="flex-1">
                          <FormLabel>Active</FormLabel>
                          <p className="text-xs text-muted-foreground">
                            Inactive branches are hidden from staff
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            data-testid="switch-branch-active"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </TabsContent>

                {}
                <TabsContent value="details" className="space-y-3 mt-3">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <MapPin className="h-3.5 w-3.5 inline mr-1" />
                          Address
                        </FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-branch-address"
                            placeholder="123 Main St, City"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <Phone className="h-3.5 w-3.5 inline mr-1" />
                            Phone
                          </FormLabel>
                          <FormControl>
                            <Input
                              data-testid="input-branch-phone"
                              placeholder="+1 555 000 0000"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            <Mail className="h-3.5 w-3.5 inline mr-1" />
                            Email
                          </FormLabel>
                          <FormControl>
                            <Input
                              data-testid="input-branch-email"
                              placeholder="branch@store.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Globe className="h-3.5 w-3.5 inline mr-1" />
                          Website
                        </FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-branch-website"
                            placeholder="https://yourstore.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Info className="h-3.5 w-3.5 inline mr-1" />
                          Notes / Description
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            data-testid="input-branch-description"
                            placeholder="Internal notes about this branch…"
                            className="resize-none text-sm"
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </TabsContent>

                {}
                <TabsContent value="hours" className="mt-3 space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Set when this branch is open. The "Open Now" badge on the card uses these hours.
                  </p>
                  <FormField
                    control={form.control}
                    name="openingHours"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <OpeningHoursEditor
                            value={
                              (field.value ?? DEFAULT_OPENING_HOURS) as Record<
                                string,
                                { open: string; close: string; closed: boolean }
                              >
                            }
                            onChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </TabsContent>

                {}
                <TabsContent value="settings" className="space-y-3 mt-3">
                  {}
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1">
                      <Globe className="h-3.5 w-3.5 inline mr-0.5" />
                      Country
                    </p>
                    <button
                      type="button"
                      data-testid="btn-branch-country-picker"
                      onClick={() => {
                        setShowCountryPicker(true);
                        setTimeout(() => countrySearchRef.current?.focus(), 50);
                      }}
                      className="flex items-center gap-2 w-full h-10 px-3 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground text-left text-sm transition-colors"
                    >
                      {branchCountry ? (
                        <>
                          <img
                            src={`https://flagcdn.com/w40/${branchCountry.code.toLowerCase()}.png`}
                            srcSet={`https://flagcdn.com/w80/${branchCountry.code.toLowerCase()}.png 2x`}
                            alt={branchCountry.code}
                            className="w-6 h-4 object-cover rounded-[3px] shrink-0 shadow-sm"
                          />
                          <span className="flex-1 font-medium">{branchCountry.name}</span>
                          <span className="text-xs text-muted-foreground shrink-0">
                            {branchCountry.currency}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground flex-1">
                          Select country (sets timezone)
                        </span>
                      )}
                    </button>
                    <p className="text-[11px] text-muted-foreground">
                      Choosing a country auto-sets the timezone below.
                    </p>
                  </div>

                  {}
                  {showCountryPicker && (
                    <div
                      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                      onClick={() => setShowCountryPicker(false)}
                    >
                      <div
                        className="w-full max-w-sm bg-card rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="px-4 pt-4 pb-3 border-b border-border/30">
                          <p className="text-sm font-bold text-foreground mb-2">Select Country</p>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50 pointer-events-none" />
                            <input
                              ref={countrySearchRef}
                              type="text"
                              value={countrySearch}
                              onChange={(e) => setCountrySearch(e.target.value)}
                              placeholder="Search country…"
                              className="w-full h-9 pl-8 pr-3 rounded-xl bg-secondary/60 border border-border/30 text-sm outline-none focus:border-primary/40 transition-all"
                            />
                          </div>
                        </div>
                        <div className="overflow-y-auto py-2">
                          {COUNTRY_LIST.filter(
                            (c) =>
                              !countrySearch ||
                              c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
                              c.code.toLowerCase().includes(countrySearch.toLowerCase()),
                          ).map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              data-testid={`btn-branch-country-${c.code}`}
                              onClick={() => {
                                setBranchCountry(c);
                                form.setValue("timezone", c.timezone);
                                setShowCountryPicker(false);
                                setCountrySearch("");
                              }}
                              className={[
                                "w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/60 transition-colors text-left",
                                branchCountry?.code === c.code ? "bg-primary/8" : "",
                              ].join(" ")}
                            >
                              <img
                                src={`https://flagcdn.com/w40/${c.code.toLowerCase()}.png`}
                                srcSet={`https://flagcdn.com/w80/${c.code.toLowerCase()}.png 2x`}
                                alt={c.code}
                                className="w-7 h-5 object-cover rounded-[3px] shrink-0 shadow-sm"
                              />
                              <span className="flex-1 text-sm font-medium">{c.name}</span>
                              <span className="text-xs text-muted-foreground shrink-0">
                                {c.currency} · {c.phonePrefix}
                              </span>
                              {branchCountry?.code === c.code && (
                                <Check className="h-4 w-4 text-primary shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <FormField
                    control={form.control}
                    name="timezone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Clock className="h-3.5 w-3.5 inline mr-1" />
                          Timezone
                        </FormLabel>
                        {branchCountry ? (
                          <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-input bg-secondary/50 text-sm text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span className="flex-1">{field.value || branchCountry.timezone}</span>
                            <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded font-medium">
                              Auto
                            </span>
                          </div>
                        ) : (
                          <Select value={field.value ?? ""} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger data-testid="select-branch-timezone">
                                <SelectValue placeholder="Select timezone" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {TIMEZONES.map((tz) => (
                                <SelectItem key={tz} value={tz}>
                                  {tz.replace(/_/g, " ")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        <p className="text-[11px] text-muted-foreground">
                          {branchCountry
                            ? `Set automatically from ${branchCountry.name}.`
                            : 'Used to display "Open Now" based on local time.'}
                        </p>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="taxRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Percent className="h-3.5 w-3.5 inline mr-1" />
                          Tax Rate (%)
                        </FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-branch-tax-rate"
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="e.g. 8.5"
                            {...field}
                          />
                        </FormControl>
                        <p className="text-[11px] text-muted-foreground">
                          Override the default tax rate for this branch specifically.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
              </Tabs>

              <DialogFooter className="pt-2">
                <Button type="button" variant="ghost" onClick={handleClose}>
                  Cancel
                </Button>
                <Button
                  data-testid="button-save-branch"
                  type="submit"
                  disabled={createBranch.isPending || updateBranch.isPending || loadingTemplate}
                >
                  {createBranch.isPending || loadingTemplate
                    ? loadingTemplate
                      ? "Loading…"
                      : "Creating…"
                    : isEditing
                      ? "Update"
                      : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
