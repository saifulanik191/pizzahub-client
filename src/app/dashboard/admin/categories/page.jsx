"use client";

// ============================================================
// ADMIN — MANAGE CATEGORIES (Phase 08)
// GET    /admin/categories
// POST   /admin/categories            { name, description?, icon?, image?, isActive? }
// PATCH  /admin/categories/:id        { ...same fields }
// DELETE /admin/categories/:id        -> 409 CATEGORY_HAS_LISTINGS when in use
// ============================================================

import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  LayoutGrid,
  Pencil,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";

import {
  AdminHeader,
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  InfoItem,
  Modal,
  Spinner,
  TableSkeleton,
  inputClass,
  primaryButton,
  secondaryButton,
  tableCardClass,
} from "@/app/components/admin/AdminUI";
import { adminFetch, formatDate, useAdminData } from "@/app/lib/admin";
import { authClient } from "@/app/lib/auth-client";

const emptyForm = {
  name: "",
  description: "",
  icon: "",
  image: "",
  isActive: true,
};

const ManageCategoriesPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const { data, loading, error, reload } = useAdminData("/admin/categories", {
    enabled,
  });
  const categories = Array.isArray(data) ? data : [];

  // Create / edit modal
  const [form, setForm] = useState({
    open: false,
    mode: "create",
    category: null,
    values: emptyForm,
    saving: false,
    error: "",
  });

  // Delete confirmation
  const [removing, setRemoving] = useState({
    open: false,
    category: null,
    loading: false,
    error: "",
  });

  const openCreate = () =>
    setForm({
      open: true,
      mode: "create",
      category: null,
      values: emptyForm,
      saving: false,
      error: "",
    });

  const openEdit = (category) =>
    setForm({
      open: true,
      mode: "edit",
      category,
      values: {
        name: category.name || "",
        description: category.description || "",
        icon: category.icon || "",
        image: category.image || "",
        isActive: category.isActive !== false,
      },
      saving: false,
      error: "",
    });

  const closeForm = () => {
    if (form.saving) return;
    setForm((prev) => ({ ...prev, open: false, error: "" }));
  };

  const updateField = (field, value) =>
    setForm((prev) => ({
      ...prev,
      values: { ...prev.values, [field]: value },
    }));

  const handleSave = async (event) => {
    event.preventDefault();
    if (form.saving) return;

    const name = form.values.name.trim();
    if (!name) {
      setForm((prev) => ({ ...prev, error: "Category name is required." }));
      return;
    }

    setForm((prev) => ({ ...prev, saving: true, error: "" }));
    const toastId = toast.loading(
      form.mode === "create" ? "Creating category..." : "Saving changes...",
    );

    try {
      const payload = {
        name,
        description: form.values.description.trim(),
        icon: form.values.icon.trim(),
        image: form.values.image.trim(),
        isActive: form.values.isActive,
      };

      const result =
        form.mode === "create"
          ? await adminFetch("/admin/categories", {
              method: "POST",
              body: payload,
            })
          : await adminFetch(`/admin/categories/${form.category._id}`, {
              method: "PATCH",
              body: payload,
            });

      toast.success(
        result?.message ||
          (form.mode === "create"
            ? "Category created."
            : "Category updated."),
        { id: toastId },
      );
      setForm((prev) => ({ ...prev, open: false, saving: false }));
      reload();
    } catch (err) {
      console.error("Category save failed:", err);
      setForm((prev) => ({
        ...prev,
        saving: false,
        error: err.message || "Could not save category.",
      }));
      toast.error(err.message || "Could not save category.", { id: toastId });
    }
  };

  const askDelete = (category) =>
    setRemoving({ open: true, category, loading: false, error: "" });

  const closeDelete = () => {
    if (removing.loading) return;
    setRemoving({ open: false, category: null, loading: false, error: "" });
  };

  const handleDelete = async () => {
    if (!removing.category || removing.loading) return;
    setRemoving((prev) => ({ ...prev, loading: true, error: "" }));
    const toastId = toast.loading("Deleting category...");

    try {
      const result = await adminFetch(
        `/admin/categories/${removing.category._id}`,
        { method: "DELETE" },
      );
      toast.success(result?.message || "Category deleted.", { id: toastId });
      setRemoving({ open: false, category: null, loading: false, error: "" });
      reload();
    } catch (err) {
      console.error("Category delete failed:", err);
      const message =
        err.message || "Could not delete this category.";
      setRemoving((prev) => ({ ...prev, loading: false, error: message }));
      toast.error(message, { id: toastId });
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Manage Categories"
        description="Create, rename, hide or delete marketplace categories. Categories that still have listings attached are protected from deletion."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
          {loading
            ? "Loading..."
            : `${categories.length} ${categories.length === 1 ? "category" : "categories"}`}
        </span>

        <button type="button" onClick={openCreate} className={primaryButton}>
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
          Add category
        </button>
      </AdminHeader>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* INFO NOTE */}
      <div className="mb-6 rounded-2xl border border-[#E3DCD0] bg-[#FBFAF8] px-5 py-4 text-sm leading-6 text-[#5C6B65]">
        Renaming a category also updates the category name shown on every
        attached listing. Deleting is blocked while any listing still belongs
        to the category — move or delete those listings first.
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : !error && categories.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="No categories yet"
          description="Create your first category so sellers can classify their listings."
        >
          <button type="button" onClick={openCreate} className={primaryButton}>
            <Plus aria-hidden="true" className="h-3.5 w-3.5" />
            Add category
          </button>
        </EmptyState>
      ) : categories.length > 0 ? (
        <div className={tableCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-5 py-4 font-bold">Category</th>
                  <th className="px-5 py-4 font-bold">Slug</th>
                  <th className="px-5 py-4 font-bold">Listings</th>
                  <th className="px-5 py-4 font-bold">Visibility</th>
                  <th className="px-5 py-4 font-bold">Updated</th>
                  <th className="px-5 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {categories.map((category) => (
                  <tr key={category._id} className="align-top">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F7F4EE] text-[#15493A]">
                          {category.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Tag aria-hidden="true" className="h-5 w-5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-[#14201C]">
                            {category.name}
                          </p>
                          {category.description ? (
                            <p className="mt-0.5 max-w-md text-xs leading-5 text-[#5C6B65]">
                              {category.description}
                            </p>
                          ) : (
                            <p className="mt-0.5 text-xs italic text-[#8A9691]">
                              No description
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-[#F7F4EE] px-2.5 py-1 font-mono text-xs text-[#5C6B65]">
                        {category.slug || "—"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-bold text-[#14201C]">
                        {category.listingCount ?? 0} total
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8A9691]">
                        {category.activeListingCount ?? 0} approved live
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {category.isActive !== false ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100">
                          Visible
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                          Hidden
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-[#5C6B65]">
                      {formatDate(category.updatedAt || category.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E3DCD0] bg-white px-3 py-1.5 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A]"
                        >
                          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => askDelete(category)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* ============ CREATE / EDIT MODAL ============ */}
      <Modal
        open={form.open}
        onClose={closeForm}
        title={form.mode === "create" ? "Add category" : "Edit category"}
        subtitle={
          form.mode === "edit"
            ? `Renaming updates ${form.category?.listingCount ?? 0} attached listing${(form.category?.listingCount ?? 0) === 1 ? "" : "s"}.`
            : "Categories let buyers browse listings by type."
        }
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={closeForm}
              disabled={form.saving}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="category-form"
              disabled={form.saving}
              className={primaryButton}
            >
              {form.saving && <Spinner />}
              {form.mode === "create" ? "Create category" : "Save changes"}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSave} className="space-y-4">
          {form.error && <ErrorBanner message={form.error} />}

          <div>
            <label
              htmlFor="category-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
            >
              Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              value={form.values.name}
              onChange={(event) => updateField("name", event.target.value)}
              maxLength={60}
              required
              placeholder="e.g. Electronics, Furniture, Books"
              className={inputClass}
            />
            <p className="mt-1.5 text-xs text-[#8A9691]">
              Names must be unique (case-insensitive), max 60 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="category-description"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
            >
              Description
            </label>
            <textarea
              id="category-description"
              value={form.values.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              maxLength={500}
              rows={3}
              placeholder="Short description shown to buyers and sellers"
              className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="category-icon"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
              >
                Icon name
              </label>
              <input
                id="category-icon"
                type="text"
                value={form.values.icon}
                onChange={(event) => updateField("icon", event.target.value)}
                maxLength={120}
                placeholder="Optional icon identifier"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="category-image"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
              >
                Image URL
              </label>
              <input
                id="category-image"
                type="url"
                value={form.values.image}
                onChange={(event) => updateField("image", event.target.value)}
                maxLength={1000}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E3DCD0] bg-[#FBFAF8] px-4 py-3">
            <input
              type="checkbox"
              checked={form.values.isActive}
              onChange={(event) =>
                updateField("isActive", event.target.checked)
              }
              className="mt-0.5 h-4 w-4 accent-[#15493A]"
            />
            <span>
              <span className="block text-sm font-bold text-[#14201C]">
                Visible to buyers and sellers
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-[#5C6B65]">
                Uncheck to hide this category from category pickers while
                keeping its listings and history intact.
              </span>
            </span>
          </label>
        </form>
      </Modal>

      {/* ============ DELETE CONFIRMATION ============ */}
      <ConfirmModal
        open={removing.open}
        title={`Delete "${removing.category?.name || "category"}"?`}
        message={
          removing.category?.listingCount > 0
            ? `This category still has ${removing.category.listingCount} attached listing${removing.category.listingCount === 1 ? "" : "s"}. The server will refuse deletion until those listings are moved or deleted.`
            : "This permanently removes the category. This action cannot be undone."
        }
        confirmLabel="Delete category"
        tone="danger"
        loading={removing.loading}
        onCancel={closeDelete}
        onConfirm={handleDelete}
      >
        {removing.error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {removing.error}
          </div>
        )}
        {removing.category && (
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem label="Listings attached">
              {removing.category.listingCount ?? 0}
            </InfoItem>
            <InfoItem label="Approved live">
              {removing.category.activeListingCount ?? 0}
            </InfoItem>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
};

export default ManageCategoriesPage;
