import { useDebounce } from "@/hooks/use-debounce";
import { useSettings } from "@/hooks/use-settings";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { type Supplier } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DEFAULT_FORM } from "../constants";
import { type SupplierForm } from "../types";

export function useSuppliersController() {
  const { t } = useTranslation();

  const { data: settings } = useSettings();

  const currency = settings?.currency ?? "₱";

  const [dialogOpen, setDialogOpen] = useState(false);

  const [editing, setEditing] = useState<Supplier | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const [form, setForm] = useState<SupplierForm>(DEFAULT_FORM);

  const [search, setSearch] = useState("");

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const [newOrderForSupplier, setNewOrderForSupplier] = useState<Supplier | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data: suppliers = [], isLoading: _isLoading } = useQuery<
    { data: Supplier[]; meta: unknown },
    Error,
    Supplier[]
  >({
    queryKey: ["/api/suppliers"],
    select: (res) => res?.data ?? [],
  });

  const { data: allPOs = [] } = useQuery<{ data: any[]; meta: unknown }, Error, any[]>({
    queryKey: ["/api/purchase-orders"],
    select: (res) => res?.data ?? [],
  });

  const createMutation = useMutation({
    mutationFn: (data: SupplierForm) => apiRequest("POST", "/api/suppliers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suppliers"] });
      closeDialog();
    },
    onError: () => {},
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<SupplierForm> }) =>
      apiRequest("PUT", `/api/suppliers/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suppliers"] });
      closeDialog();
    },
    onError: () => {},
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/suppliers/${id}`),
    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: ["/api/suppliers"] });
      const previous = queryClient.getQueryData<any[]>(["/api/suppliers"]);
      queryClient.setQueryData<any[]>(["/api/suppliers"], (old) =>
        Array.isArray(old) ? old.filter((s) => s.id !== id) : [],
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["/api/suppliers"], ctx.previous);
    },
    onSuccess: () => {
      setDeleteTarget(null);
      setSelectedSupplier(null);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm(DEFAULT_FORM);
    setDialogOpen(true);
  }

  function openEdit(s: Supplier) {
    setEditing(s);
    setForm({
      name: s.name,
      contactPerson: s.contactPerson ?? "",
      phone: s.phone ?? "",
      email: s.email ?? "",
      address: s.address ?? "",
      notes: s.notes ?? "",
    });
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditing(null);
    setForm(DEFAULT_FORM);
  }

  function handleSubmit() {
    if (!form.name.trim()) {
      return;
    }
    const data = {
      name: form.name,
      contactPerson: form.contactPerson || undefined,
      phone: form.phone || undefined,
      email: form.email || undefined,
      address: form.address || undefined,
      notes: form.notes || undefined,
    };
    if (editing) updateMutation.mutate({ id: editing.id, data });
    else createMutation.mutate(form);
  }

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      (s.contactPerson ?? "").toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      (s.phone ?? "").includes(debouncedSearch),
  );

  const totalPending = allPOs
    .filter((p) => p.status === "pending")
    .reduce((s: number, p: any) => s + parseFloat(p.totalAmount || "0"), 0);

  const totalSpentAllTime = allPOs
    .filter((p) => p.status === "received")
    .reduce((s: number, p: any) => s + parseFloat(p.totalAmount || "0"), 0);

  const pendingCount = allPOs.filter((p) => p.status === "pending").length;

  const supplierOrderMap = new Map<
    number,
    { count: number; lastAt: string | null; pending: number }
  >();

  for (const po of allPOs) {
    if (!po.supplierId) continue;
    const existing = supplierOrderMap.get(po.supplierId) ?? { count: 0, lastAt: null, pending: 0 };
    existing.count++;
    if (po.status === "pending") existing.pending++;
    if (!existing.lastAt || po.createdAt > existing.lastAt) existing.lastAt = po.createdAt;
    supplierOrderMap.set(po.supplierId, existing);
  }

  return {
    t,
    settings,
    currency,
    dialogOpen,
    setDialogOpen,
    editing,
    setEditing,
    deleteTarget,
    setDeleteTarget,
    form,
    setForm,
    search,
    setSearch,
    selectedSupplier,
    setSelectedSupplier,
    newOrderForSupplier,
    setNewOrderForSupplier,
    debouncedSearch,
    suppliers,
    _isLoading,
    allPOs,
    createMutation,
    updateMutation,
    deleteMutation,
    openCreate,
    openEdit,
    closeDialog,
    handleSubmit,
    filtered,
    totalPending,
    totalSpentAllTime,
    pendingCount,
    supplierOrderMap,
  };
}

export type SuppliersController = ReturnType<typeof useSuppliersController>;
