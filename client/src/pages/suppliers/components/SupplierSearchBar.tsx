import { Input } from "@/components/ui/input";
import type { SuppliersController } from "../hooks/use-suppliers-controller";

export function SupplierSearchBar({ ctl }: { ctl: SuppliersController }) {
  const { t, search, setSearch } = ctl;

  return (
    <Input
      placeholder={t("suppliers.searchPlaceholder")}
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="max-w-sm"
      data-testid="input-supplier-search"
    />
  );
}
