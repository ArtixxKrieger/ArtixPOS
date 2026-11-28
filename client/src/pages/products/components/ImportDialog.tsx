import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Upload, AlertCircle, CheckCircle2, FileText } from "lucide-react";
import type { ProductsController } from "../hooks/use-products-controller";

export function ImportDialog({ ctl }: { ctl: ProductsController }) {
  const {
    importOpen,
    setImportOpen,
    importRows,
    importResult,
    importFileName,
    fileInputRef,
    importMutation,
    resetImport,
  } = ctl;

  return (
    <Dialog
      open={importOpen}
      onOpenChange={(v) => {
        setImportOpen(v);
        if (!v) resetImport();
      }}
    >
      <DialogContent className="max-w-lg rounded-3xl max-h-[90dvh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Upload className="h-4 w-4 text-primary" />
            Import Products from CSV
          </DialogTitle>
        </DialogHeader>

        {importResult ? (
          <div className="flex-1 space-y-4 py-2">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-emerald-500/10 rounded-2xl p-3 text-center">
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {importResult.created}
                </p>
                <p className="text-[10px] font-semibold text-emerald-600/70 dark:text-emerald-400/70 mt-0.5">
                  Created
                </p>
              </div>
              <div className="bg-blue-500/10 rounded-2xl p-3 text-center">
                <p className="text-2xl font-black text-blue-600 dark:text-blue-400">
                  {importResult.updated}
                </p>
                <p className="text-[10px] font-semibold text-blue-600/70 dark:text-blue-400/70 mt-0.5">
                  Updated
                </p>
              </div>
              <div
                className={[
                  "rounded-2xl p-3 text-center",
                  importResult.errors > 0 ? "bg-rose-500/10" : "bg-muted/40",
                ].join(" ")}
              >
                <p
                  className={[
                    "text-2xl font-black",
                    importResult.errors > 0 ? "text-rose-500" : "text-muted-foreground",
                  ].join(" ")}
                >
                  {importResult.errors}
                </p>
                <p
                  className={[
                    "text-[10px] font-semibold mt-0.5",
                    importResult.errors > 0 ? "text-rose-500/70" : "text-muted-foreground/60",
                  ].join(" ")}
                >
                  Errors
                </p>
              </div>
            </div>

            {importResult.errorList.length > 0 && (
              <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-3 space-y-1 max-h-40 overflow-y-auto">
                <p className="text-xs font-semibold text-rose-500 mb-2 flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5" /> Errors
                </p>
                {importResult.errorList.map((e, i) => (
                  <p key={i} className="text-[11px] text-rose-500/80">
                    {e}
                  </p>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <p className="text-sm text-muted-foreground">
                Import complete. Your inventory has been updated.
              </p>
            </div>

            <Button
              className="w-full rounded-2xl"
              onClick={() => {
                setImportOpen(false);
                resetImport();
              }}
              data-testid="button-import-done"
            >
              Done
            </Button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-4 min-h-0">
            {}
            <button
              type="button"
              className="border-2 border-dashed border-border rounded-2xl p-6 text-center flex flex-col items-center gap-2 hover:border-primary/40 hover:bg-primary/5 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              data-testid="button-choose-csv"
            >
              {importFileName ? (
                <>
                  <FileText className="h-8 w-8 text-primary/60" />
                  <p className="text-sm font-semibold text-foreground">{importFileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {importRows.length} row{importRows.length !== 1 ? "s" : ""} detected · Click to
                    change
                  </p>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm font-semibold">Choose a CSV file</p>
                  <p className="text-xs text-muted-foreground/60">
                    Columns: name, category, price, sku, barcode, taxRate, trackStock, stock,
                    lowStockThreshold
                  </p>
                </>
              )}
            </button>

            {}
            {importRows.length > 0 && (
              <div className="flex-1 overflow-auto border border-border/40 rounded-2xl min-h-0">
                <table className="w-full text-[11px]">
                  <thead className="sticky top-0 bg-muted/60 backdrop-blur-sm">
                    <tr>
                      {["Name", "Category", "Price", "SKU", "Track Stock"].map((h) => (
                        <th
                          key={h}
                          className="px-3 py-2 text-left font-semibold text-muted-foreground whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {importRows.slice(0, 50).map((row, i) => (
                      <tr key={i} className="border-t border-border/20 hover:bg-muted/20">
                        <td className="px-3 py-2 font-medium max-w-[120px] truncate">{row.name}</td>
                        <td className="px-3 py-2 text-muted-foreground">{row.category || "—"}</td>
                        <td className="px-3 py-2 tabular-nums">{row.price || "—"}</td>
                        <td className="px-3 py-2 font-mono text-muted-foreground">
                          {row.sku || "—"}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={[
                              "px-1.5 py-0.5 rounded-md text-[10px] font-semibold",
                              row.trackStock
                                ? "bg-emerald-500/10 text-emerald-600"
                                : "bg-muted text-muted-foreground",
                            ].join(" ")}
                          >
                            {row.trackStock ? "Yes" : "No"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {importRows.length > 50 && (
                  <p className="text-center text-[11px] text-muted-foreground/50 py-2">
                    + {importRows.length - 50} more rows
                  </p>
                )}
              </div>
            )}

            {}
            {!importFileName && (
              <div className="bg-muted/40 rounded-2xl p-3 text-[11px] text-muted-foreground space-y-1">
                <p className="font-semibold text-foreground/70">CSV tips</p>
                <p>• First row must be column headers</p>
                <p>• Products matched by SKU (then name) — existing ones are updated</p>
                <p>• Download your current products via Export to use as a template</p>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                className="flex-1 rounded-2xl"
                onClick={() => {
                  setImportOpen(false);
                  resetImport();
                }}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 rounded-2xl"
                disabled={importRows.length === 0 || importMutation.isPending}
                onClick={() => importMutation.mutate(importRows)}
                data-testid="button-confirm-import"
              >
                {importMutation.isPending
                  ? "Importing…"
                  : `Import ${importRows.length} product${importRows.length !== 1 ? "s" : ""}`}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
