import { useBranchBusiness, useBusinessTerminology } from "@/hooks/use-branch-business";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-settings";
import { nativeFetch } from "@/lib/queryClient";
import { type Product, type StockLog, type InsertProduct } from "@shared/schema";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { type CsvRow, type ImportResult, type ProductFormData, type SizeItem } from "../types";
import { parseCsv } from "../utils";

export function useProductsController() {
  const { data: products = [], isLoading: _isLoading } = useProducts();

  const { data: settings } = useSettings();

  const { businessSubType } = useBranchBusiness();

  const createProduct = useCreateProduct();

  const updateProduct = useUpdateProduct();

  const deleteProduct = useDeleteProduct();

  const { productPlural } = useBusinessTerminology();

  const { businessType, showBarcode: _showInven } = useBranchBusiness();

  const isFoodBeverage = businessType === "food_beverage";

  const isPharmacy = businessSubType === "pharmacy" || businessSubType === "drugstore";

  const isPerishable =
    isPharmacy ||
    businessSubType === "perishable_goods" ||
    businessSubType === "grocery" ||
    businessSubType === "grocery_enhanced";

  const { data: _ingredients = [] } = useQuery<
    { data: { id: number; name: string; unit: string; stockQty: string }[]; meta: unknown },
    Error,
    { id: number; name: string; unit: string; stockQty: string }[]
  >({
    queryKey: ["/api/ingredients"],
    enabled: isFoodBeverage,
    select: (res) => res?.data ?? [],
  });

  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const deleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [stockHistoryProduct, setStockHistoryProduct] = useState<Product | null>(null);

  const [importOpen, setImportOpen] = useState(false);

  const [importRows, setImportRows] = useState<CsvRow[]>([]);

  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const [importFileName, setImportFileName] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showCameraScanner, setShowCameraScanner] = useState(false);

  const queryClient = useQueryClient();

  const handleCatalogScan = (barcode: string) => {
    const match = products.find((p) => p.barcode === barcode);
    if (match) {
      openEdit(match);
    } else {
      setEditingId(null);
      form.reset({
        name: "",
        price: "",
        category: "General",
        sku: "",
        barcode,
        taxRate: "",
        trackStock: false,
        stock: null,
        lowStockThreshold: null,
        sizes: [],
        expiryDate: "",
        batchNumber: "",
        requiresPrescription: false,
        genericName: "",
      });
      setIsDialogOpen(true);
    }
  };

  const importMutation = useMutation({
    mutationFn: async (rows: CsvRow[]) => {
      const res = await nativeFetch("/api/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json() as Promise<ImportResult>;
    },
    onSuccess: (result) => {
      setImportResult(result);
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
    },
    onError: (err: Error) => {},
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    setImportResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const rows = parseCsv(text);
      setImportRows(rows);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleExport = () => {
    const a = document.createElement("a");
    a.href = "/api/products/export";
    a.download = "products.csv";
    a.click();
  };

  const resetImport = () => {
    setImportRows([]);
    setImportResult(null);
    setImportFileName("");
  };

  const { data: stockLogs = [], isLoading: _stockLogsLoading } = useQuery<StockLog[]>({
    queryKey: ["/api/products", stockHistoryProduct?.id, "stock-logs"],
    queryFn: async () => {
      if (!stockHistoryProduct) return [];
      const res = await nativeFetch(`/api/products/${stockHistoryProduct.id}/stock-logs`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!stockHistoryProduct,
  });

  const requestDelete = (id: number) => {
    if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
    setPendingDeleteId(id);
    deleteTimerRef.current = setTimeout(() => setPendingDeleteId(null), 3000);
  };

  const confirmDelete = (id: number) => {
    if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
    setPendingDeleteId(null);
    deleteProduct.mutate(id, {
      onSuccess: () => undefined,
      onError: () => {},
    });
  };

  const currency = settings?.currency || "₱";

  const form = useForm<ProductFormData>({
    defaultValues: {
      name: "",
      price: "",
      category: "General",
      sku: "",
      barcode: "",
      taxRate: "",
      trackStock: false,
      stock: null,
      lowStockThreshold: null,
      sizes: [],
      expiryDate: "",
      batchNumber: "",
      requiresPrescription: false,
      genericName: "",
    },
  });

  const {
    fields: sizeFields,
    append: appendSize,
    remove: removeSize,
  } = useFieldArray({
    control: form.control,
    name: "sizes",
  });

  const [scanningBarcode, setScanningBarcode] = useState(false);

  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!scanningBarcode || !isDialogOpen) return;

    let buf = "";
    let lastAt = 0;

    function onKey(e: KeyboardEvent) {
      const now = Date.now();
      const gap = now - lastAt;
      const isTerminator = e.key === "Enter" || e.key === "Tab" || e.key === "\r";

      if (isTerminator) {
        if (buf.length >= 4) {
          let s = buf;
          for (const pfx of [
            "]C1",
            "]C0",
            "]E0",
            "]E2",
            "]Q1",
            "]A0",
            "]I1",
            "]d1",
            "]G0",
            "]F1",
          ]) {
            if (s.startsWith(pfx)) {
              s = s.slice(pfx.length);
              break;
            }
          }

          s = s.replace(/[\x00-\x1F\x7F]/g, "").trim();
          if (s.length >= 4) {
            form.setValue("barcode", s, { shouldDirty: true });
            setScanningBarcode(false);
            if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
            e.preventDefault();
          }
        }
        buf = "";
        lastAt = 0;
        return;
      }
      if (e.key === "Escape") {
        setScanningBarcode(false);
        buf = "";
        return;
      }
      if (e.key.length !== 1) return;
      if (gap > 100 && buf.length > 0) buf = "";
      buf += e.key;
      lastAt = now;
    }

    document.addEventListener("keydown", onKey);
    scanTimeoutRef.current = setTimeout(() => setScanningBarcode(false), 15_000);

    return () => {
      document.removeEventListener("keydown", onKey);
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    };
  }, [scanningBarcode, isDialogOpen, form]);

  const filtered = products.filter(
    (p) => p.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ?? false,
  );

  const onSubmit = (data: ProductFormData) => {
    if (!data.name?.trim()) {
      return;
    }
    if (!data.price?.toString().trim() || isNaN(parseFloat(data.price.toString()))) {
      return;
    }
    const payload: InsertProduct = {
      name: data.name,
      price: data.price.toString(),
      category: data.category || "General",
      sku: data.sku || null,
      barcode: data.barcode || null,
      taxRate: data.taxRate || null,
      trackStock: data.trackStock ?? false,
      stock: data.trackStock ? (data.stock ?? 0) : null,
      lowStockThreshold: data.trackStock ? (data.lowStockThreshold ?? 5) : null,
      sizes: data.sizes || [],
      modifiers: [],
      hasSizes: (data.sizes?.length || 0) > 0,
      hasModifiers: false,
      expiryDate: data.expiryDate || null,
      batchNumber: data.batchNumber || null,
      requiresPrescription: data.requiresPrescription ?? false,
      genericName: data.genericName || null,
    };
    if (editingId) {
      updateProduct.mutate(
        { id: editingId, ...payload },
        {
          onSuccess: () => {
            setIsDialogOpen(false);
            setEditingId(null);
            form.reset();
          },
          onError: (err) => {},
        },
      );
    } else {
      createProduct.mutate(payload, {
        onSuccess: () => {
          setIsDialogOpen(false);
          form.reset();
        },
        onError: (err) => {},
      });
    }
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    form.reset({
      name: p.name || "",
      price: p.price?.toString() || "",
      category: p.category || "General",
      sku: p.sku || "",
      barcode: p.barcode || "",
      taxRate: p.taxRate || "",
      trackStock: p.trackStock ?? false,
      stock: p.stock ?? null,
      lowStockThreshold: p.lowStockThreshold ?? null,
      sizes: (p.sizes as SizeItem[]) || [],
      expiryDate: (p as any).expiryDate || "",
      batchNumber: (p as any).batchNumber || "",
      requiresPrescription: (p as any).requiresPrescription ?? false,
      genericName: (p as any).genericName || "",
    });
    setIsDialogOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    form.reset({
      name: "",
      price: "",
      category: "General",
      sku: "",
      barcode: "",
      taxRate: "",
      trackStock: false,
      stock: null,
      lowStockThreshold: null,
      sizes: [],
      expiryDate: "",
      batchNumber: "",
      requiresPrescription: false,
      genericName: "",
    });
    setIsDialogOpen(true);
  };

  return {
    products,
    _isLoading,
    settings,
    businessSubType,
    createProduct,
    updateProduct,
    deleteProduct,
    productPlural,
    businessType,
    _showInven,
    isFoodBeverage,
    isPharmacy,
    isPerishable,
    _ingredients,
    search,
    setSearch,
    debouncedSearch,
    editingId,
    setEditingId,
    isDialogOpen,
    setIsDialogOpen,
    pendingDeleteId,
    setPendingDeleteId,
    deleteTimerRef,
    stockHistoryProduct,
    setStockHistoryProduct,
    importOpen,
    setImportOpen,
    importRows,
    setImportRows,
    importResult,
    setImportResult,
    importFileName,
    setImportFileName,
    fileInputRef,
    showCameraScanner,
    setShowCameraScanner,
    queryClient,
    handleCatalogScan,
    importMutation,
    handleFileChange,
    handleExport,
    resetImport,
    stockLogs,
    _stockLogsLoading,
    requestDelete,
    confirmDelete,
    currency,
    form,
    sizeFields,
    appendSize,
    removeSize,
    scanningBarcode,
    setScanningBarcode,
    scanTimeoutRef,
    filtered,
    onSubmit,
    openEdit,
    openCreate,
  };
}

export type ProductsController = ReturnType<typeof useProductsController>;
