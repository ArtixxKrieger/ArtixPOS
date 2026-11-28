import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
  Search,
  Camera,
  Download,
  Upload,
  Plus,
  ScanBarcode,
  X,
  CalendarClock,
} from "lucide-react";
import type { ProductsController } from "../hooks/use-products-controller";

export function ProductListSection({ ctl }: { ctl: ProductsController }) {
  const {
    products,
    createProduct,
    updateProduct,
    productPlural,
    isFoodBeverage,
    isPharmacy,
    isPerishable,
    search,
    setSearch,
    editingId,
    isDialogOpen,
    setIsDialogOpen,
    setImportOpen,
    fileInputRef,
    setShowCameraScanner,
    handleFileChange,
    handleExport,
    resetImport,
    currency,
    form,
    sizeFields,
    appendSize,
    removeSize,
    scanningBarcode,
    setScanningBarcode,
    onSubmit,
    openCreate,
  } = ctl;

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
      <div>
        <h2 className="text-xl font-black tracking-tight">{productPlural}</h2>
        <p className="text-xs text-muted-foreground font-medium mt-0.5">
          {products.length}{" "}
          {products.length !== 1
            ? productPlural.toLowerCase()
            : productPlural.toLowerCase().replace(/s$/, "")}{" "}
          in catalog
        </p>
      </div>

      <div className="flex w-full sm:w-auto gap-2.5 flex-wrap">
        <div className="relative flex-1 sm:w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`Search ${productPlural.toLowerCase()}...`}
            className="pl-9 h-10 bg-card border-none rounded-2xl shadow-sm text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-inventory"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleFileChange}
          data-testid="input-import-csv"
        />

        <button
          onClick={() => setShowCameraScanner(true)}
          className="h-10 px-3 rounded-2xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1.5 text-sm font-medium shadow-sm shrink-0"
          data-testid="button-open-camera-scanner"
          title="Scan barcode with camera"
        >
          <Camera className="h-4 w-4" />
          <span className="hidden sm:inline">Scan</span>
        </button>

        <button
          onClick={handleExport}
          className="h-10 px-3 rounded-2xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1.5 text-sm font-medium shadow-sm shrink-0"
          data-testid="button-export-csv"
          title="Export as CSV"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button
          onClick={() => {
            resetImport();
            setImportOpen(true);
          }}
          className="h-10 px-3 rounded-2xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center gap-1.5 text-sm font-medium shadow-sm shrink-0"
          data-testid="button-open-import"
          title="Import from CSV"
        >
          <Upload className="h-4 w-4" />
          <span className="hidden sm:inline">Import</span>
        </button>

        <Dialog
          open={isDialogOpen}
          onOpenChange={(v) => {
            setIsDialogOpen(v);
            if (!v) setScanningBarcode(false);
          }}
        >
          <DialogTrigger asChild>
            <Button
              onClick={openCreate}
              className="rounded-2xl h-10 px-4 shadow-md bg-primary text-white hover:opacity-90 transition-opacity shrink-0"
              data-testid="button-add-product"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline ml-1">Add Item</span>
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-[480px] max-w-[calc(100vw-24px)] max-h-[92dvh] overflow-y-auto rounded-3xl border-none shadow-2xl">
            <DialogHeader className="pb-2">
              <DialogTitle className="text-xl font-black">
                {editingId ? "Edit Product" : "New Product"}
              </DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-sm">Product Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value || ""}
                          className="h-11 rounded-xl bg-secondary border-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-sm">
                          Base Price ({currency})
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            inputMode="decimal"
                            {...field}
                            value={field.value ?? ""}
                            placeholder="0.00"
                            className="h-11 rounded-xl bg-secondary border-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-sm">Category</FormLabel>
                        <FormControl>
                          <Input {...field} className="h-11 rounded-xl bg-secondary border-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-sm">
                          SKU <span className="text-muted-foreground font-normal">(opt.)</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value ?? ""}
                            placeholder="PROD-001"
                            className="h-11 rounded-xl bg-secondary border-none font-mono"
                            data-testid="input-product-sku"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="barcode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-sm">
                          Barcode <span className="text-muted-foreground font-normal">(opt.)</span>
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder={
                                scanningBarcode ? "Aim scanner and scan now…" : "e.g. 4006381333931"
                              }
                              readOnly={scanningBarcode}
                              className={[
                                "h-11 rounded-xl bg-secondary border-none font-mono pr-10 transition-all",
                                scanningBarcode
                                  ? "ring-2 ring-emerald-500/50 bg-emerald-500/5 placeholder:text-emerald-600 dark:placeholder:text-emerald-400 placeholder:font-sans placeholder:text-xs"
                                  : "",
                              ].join(" ")}
                              data-testid="input-product-barcode"
                            />
                            <button
                              type="button"
                              title={
                                scanningBarcode ? "Cancel scan (Esc)" : "Scan barcode with scanner"
                              }
                              onClick={() => setScanningBarcode((v) => !v)}
                              data-testid="button-scan-barcode"
                              className={[
                                "absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 transition-all",
                                scanningBarcode
                                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 animate-pulse"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted",
                              ].join(" ")}
                            >
                              <ScanBarcode className="w-4 h-4" />
                            </button>
                          </div>
                        </FormControl>
                        {scanningBarcode && (
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Listening for scanner — press Esc to cancel
                          </p>
                        )}
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="taxRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-sm">
                        Tax Rate %{" "}
                        <span className="text-muted-foreground font-normal">
                          (optional — overrides global rate)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          type="number"
                          min={0}
                          max={100}
                          step="0.01"
                          placeholder="Leave blank to use global rate"
                          className="h-11 rounded-xl bg-secondary border-none"
                          data-testid="input-product-tax-rate"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {}
                {!isFoodBeverage && (
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="trackStock"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between bg-secondary/50 rounded-xl px-4 py-3">
                            <div>
                              <FormLabel className="font-semibold text-sm cursor-pointer">
                                Track Inventory
                              </FormLabel>
                              <p className="text-[10px] text-muted-foreground mt-0.5">
                                Monitor stock levels for this product
                              </p>
                            </div>
                            <FormControl>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={field.value}
                                data-testid="toggle-track-stock"
                                onClick={() => field.onChange(!field.value)}
                                className={[
                                  "relative h-6 w-11 rounded-full transition-all duration-200 shrink-0",
                                  field.value ? "bg-primary" : "bg-secondary border border-border",
                                ].join(" ")}
                              >
                                <span
                                  className={[
                                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200",
                                    field.value ? "left-5" : "left-0.5",
                                  ].join(" ")}
                                />
                              </button>
                            </FormControl>
                          </div>
                        </FormItem>
                      )}
                    />

                    {form.watch("trackStock") && (
                      <div className="grid grid-cols-2 gap-3">
                        <FormField
                          control={form.control}
                          name="stock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-semibold text-sm">Current Stock</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  value={field.value ?? ""}
                                  onChange={(e) =>
                                    field.onChange(e.target.value ? Number(e.target.value) : null)
                                  }
                                  placeholder="0"
                                  className="h-11 rounded-xl bg-secondary border-none"
                                  data-testid="input-product-stock"
                                />
                              </FormControl>
                              <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                                Set your actual count — sales will deduct from this number
                              </p>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="lowStockThreshold"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-semibold text-sm">
                                Low Stock Threshold
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  value={field.value ?? ""}
                                  onChange={(e) =>
                                    field.onChange(e.target.value ? Number(e.target.value) : null)
                                  }
                                  placeholder="5"
                                  className="h-11 rounded-xl bg-secondary border-none"
                                  data-testid="input-product-threshold"
                                />
                              </FormControl>
                              <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                                Get alerts when stock reaches this number. Will appear on the
                                dashboard.
                              </p>
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                  </div>
                )}

                {}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <FormLabel className="font-semibold text-sm">
                      Sizes <span className="text-muted-foreground font-normal">(optional)</span>
                    </FormLabel>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => appendSize({ name: "", price: "" })}
                      className="rounded-xl h-8 text-xs"
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add
                    </Button>
                  </div>
                  {sizeFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-center">
                      <FormField
                        control={form.control}
                        name={`sizes.${index}.name`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input
                                {...field}
                                value={field.value || ""}
                                placeholder="Size name"
                                className="rounded-xl bg-secondary border-none h-9 text-sm"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`sizes.${index}.price`}
                        render={({ field }) => (
                          <FormItem className="w-24">
                            <FormControl>
                              <Input
                                type="text"
                                inputMode="decimal"
                                {...field}
                                placeholder="Price"
                                className="rounded-xl bg-secondary border-none h-9 text-sm"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => removeSize(index)}
                        className="h-9 w-9 flex items-center justify-center text-destructive/60 hover:text-destructive rounded-xl hover:bg-destructive/10 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {}
                {isPerishable && (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CalendarClock className="h-4 w-4 text-primary/60" />
                      <p className="text-sm font-bold">Expiry & Batch Tracking</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="expiryDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold text-sm">Expiry Date</FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                value={field.value ?? ""}
                                className="h-11 rounded-xl bg-secondary border-none"
                                data-testid="input-expiry-date"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="batchNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold text-sm">
                              Lot / Batch No.{" "}
                              <span className="text-muted-foreground font-normal">(opt.)</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                value={field.value ?? ""}
                                placeholder="e.g. LOT-2024-01"
                                className="h-11 rounded-xl bg-secondary border-none font-mono"
                                data-testid="input-batch-number"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}

                {}
                {isPharmacy && (
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="genericName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-sm">
                            Generic Name{" "}
                            <span className="text-muted-foreground font-normal">(opt.)</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="e.g. Paracetamol"
                              className="h-11 rounded-xl bg-secondary border-none"
                              data-testid="input-generic-name"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="requiresPrescription"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between bg-violet-500/10 rounded-xl px-4 py-3">
                            <div>
                              <FormLabel className="font-semibold text-sm cursor-pointer text-violet-700 dark:text-violet-300">
                                Requires Prescription (Rx)
                              </FormLabel>
                              <p className="text-[10px] text-muted-foreground mt-0.5">
                                Mark if this item needs a valid prescription
                              </p>
                            </div>
                            <FormControl>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={field.value}
                                data-testid="toggle-requires-prescription"
                                onClick={() => field.onChange(!field.value)}
                                className={[
                                  "relative h-6 w-11 rounded-full transition-all duration-200 shrink-0",
                                  field.value
                                    ? "bg-violet-600"
                                    : "bg-secondary border border-border",
                                ].join(" ")}
                              >
                                <span
                                  className={[
                                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200",
                                    field.value ? "left-5" : "left-0.5",
                                  ].join(" ")}
                                />
                              </button>
                            </FormControl>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full rounded-2xl h-12 font-bold text-white shadow-lg bg-primary mt-2"
                  disabled={createProduct.isPending || updateProduct.isPending}
                  data-testid="button-submit-product"
                >
                  {editingId ? "Save Changes" : "Create Product"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
