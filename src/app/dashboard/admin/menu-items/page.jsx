"use client";

// ============================================================
// ADMIN — MANAGE LISTINGS (Phase 08)
// GET    /admin/menu-items?search=&status=&category=&featured=&condition=&sort=
// PATCH  /admin/menu-items/:id/status   { status?, isFeatured? }
// DELETE /admin/menu-items/:id          (remove inappropriate listings)
// New seller listings arrive as "pending" and must be approved here
// before they appear in public Browse Listings.
// ============================================================

import { useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Check,
  Eye,
  EyeOff,
  MapPin,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import {
  AdminHeader,
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  FilterSelect,
  InfoItem,
  Modal,
  SearchField,
  Spinner,
  TableSkeleton,
  secondaryButton,
  tableCardClass,
} from "@/app/components/admin/AdminUI";
import {
  adminFetch,
  formatDate,
  formatDateTime,
  useAdminData,
  useDebouncedValue,
} from "@/app/lib/admin";
import { authClient } from "@/app/lib/auth-client";
import { formatTaka } from "@/app/lib/currency";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

const CONDITION_LABELS = {
  new: "New",
  like_new: "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

const ManageListingsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [featured, setFeatured] = useState("");
  const [sort, setSort] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (status) params.set("status", status);
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (featured === "featured") params.set("featured", "true");
    if (featured === "regular") params.set("featured", "false");
    if (sort) params.set("sort", sort);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [debouncedSearch, status, category, condition, featured, sort]);

  const { data, loading, error, reload } = useAdminData(
    `/admin/menu-items${query}`,
    { enabled },
  );
  const items = Array.isArray(data) ? data : [];

  const { data: categoryData } = useAdminData("/admin/categories", {
    enabled,
  });
  const categories = Array.isArray(categoryData)
    ? categoryData.map((row) => row.name).filter(Boolean)
    : [];

  // { id, kind } of the listing currently being acted on
  const [acting, setActing] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [removing, setRemoving] = useState({
    open: false,
    item: null,
    loading: false,
    error: "",
  });

  const detailItem = items.find((row) => row._id === detailId) || null;

  const isBusy = (id, kind) =>
    acting?.id === id && (!kind || acting.kind === kind);

  // ============ STATUS CHANGE (approve / reject / inactive) ============
  const handleStatus = async (item, nextStatus) => {
    if (acting) return;
    setActing({ id: item._id, kind: "status" });

    const toastId = toast.loading(
      nextStatus === "approved"
        ? "Approving listing..."
        : nextStatus === "rejected"
          ? "Rejecting listing..."
          : "Updating listing...",
    );

    try {
      await adminFetch(`/admin/menu-items/${item._id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });

      toast.success(
        nextStatus === "approved"
          ? `"${item.name}" is now live in Browse Listings.`
          : nextStatus === "rejected"
            ? `"${item.name}" rejected.`
            : `"${item.name}" unpublished.`,
        { id: toastId },
      );
      reload();
    } catch (err) {
      console.error("Listing status update failed:", err);
      toast.error(err.message || "Could not update listing status.", {
        id: toastId,
      });
    } finally {
      setActing(null);
    }
  };

  // ============ FEATURE / UNFEATURE ============
  const handleFeature = async (item) => {
    if (acting) return;
    setActing({ id: item._id, kind: "feature" });
    const next = !item.isFeatured;
    const toastId = toast.loading(
      next ? "Featuring listing..." : "Removing from featured...",
    );

    try {
      await adminFetch(`/admin/menu-items/${item._id}/status`, {
        method: "PATCH",
        body: { isFeatured: next },
      });

      toast.success(
        next
          ? `"${item.name}" is now featured.`
          : `"${item.name}" removed from featured.`,
        { id: toastId },
      );
      reload();
    } catch (err) {
      console.error("Listing feature update failed:", err);
      toast.error(err.message || "Could not update featured state.", {
        id: toastId,
      });
    } finally {
      setActing(null);
    }
  };

  // ============ DELETE (remove inappropriate listing) ============
  const askDelete = (item) =>
    setRemoving({ open: true, item, loading: false, error: "" });

  const closeDelete = () => {
    if (removing.loading) return;
    setRemoving({ open: false, item: null, loading: false, error: "" });
  };

  const handleDelete = async () => {
    if (!removing.item || removing.loading) return;
    setRemoving((prev) => ({ ...prev, loading: true, error: "" }));
    const toastId = toast.loading("Removing listing...");

    try {
      await adminFetch(`/admin/menu-items/${removing.item._id}`, {
        method: "DELETE",
      });
      toast.success(`"${removing.item.name}" was removed.`, { id: toastId });
      if (detailId === removing.item._id) setDetailId(null);
      setRemoving({ open: false, item: null, loading: false, error: "" });
      reload();
    } catch (err) {
      console.error("Listing delete failed:", err);
      const message = err.message || "Could not remove this listing.";
      setRemoving((prev) => ({ ...prev, loading: false, error: message }));
      toast.error(message, { id: toastId });
    }
  };

  const hasFilters = Boolean(
    search || status || category || condition || featured || sort,
  );

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Manage Listings"
        description="Review pending submissions, approve or reject listings, feature or unfeature them and remove inappropriate items from the marketplace."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <Tag aria-hidden="true" className="h-3.5 w-3.5" />
          {loading
            ? "Loading..."
            : `Showing ${items.length} ${items.length === 1 ? "listing" : "listings"}`}
        </span>
      </AdminHeader>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* FILTERS */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search title, seller, category or location..."
        />

        <FilterSelect value={status} onChange={setStatus} label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="inactive">Inactive</option>
        </FilterSelect>

        <FilterSelect
          value={category}
          onChange={setCategory}
          label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          value={condition}
          onChange={setCondition}
          label="Filter by condition"
        >
          <option value="">Any condition</option>
          <option value="new">New</option>
          <option value="like_new">Like new</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
        </FilterSelect>

        <FilterSelect
          value={featured}
          onChange={setFeatured}
          label="Filter by featured state"
        >
          <option value="">Featured &amp; regular</option>
          <option value="featured">Featured only</option>
          <option value="regular">Regular only</option>
        </FilterSelect>

        <FilterSelect value={sort} onChange={setSort} label="Sort listings">
          <option value="">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="featured">Featured first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="title_asc">Title: A to Z</option>
          <option value="title_desc">Title: Z to A</option>
          <option value="views">Most viewed</option>
        </FilterSelect>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={7} />
      ) : !error && items.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No listings found"
          description={
            hasFilters
              ? "Try a different search term or clear some filters."
              : "Seller submissions will appear here for review."
          }
        />
      ) : items.length > 0 ? (
        <div className={tableCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-4 py-4 font-bold">Listing</th>
                  <th className="px-4 py-4 font-bold">Seller</th>
                  <th className="px-4 py-4 font-bold">Price</th>
                  <th className="px-4 py-4 font-bold">Status</th>
                  <th className="px-4 py-4 font-bold">Featured</th>
                  <th className="px-4 py-4 font-bold">Submitted</th>
                  <th className="px-4 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {items.map((item) => {
                  const current = item.status || "approved";
                  const busy = acting?.id === item._id;

                  return (
                    <tr
                      key={item._id}
                      className={`align-top ${busy ? "bg-[#FBFAF8]" : ""}`}
                    >
                      {/* LISTING */}
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F7F4EE]">
                            {item.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Tag
                                aria-hidden="true"
                                className="mx-auto mt-3 h-6 w-6 text-[#15493A]/40"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setDetailId(item._id)}
                              title={item.name}
                              className="line-clamp-2 max-w-[150px] text-left font-bold text-[#14201C] hover:underline"
                            >
                              {item.name}
                            </button>

                            <p className="mt-0.5 text-xs text-[#5C6B65]">
                              {item.category || "Others"} ·{" "}
                              {CONDITION_LABELS[item.condition] ||
                                item.condition ||
                                "Used"}
                              {item.location ? ` · ${item.location}` : ""}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#8A9691]">
                              {item.views ?? 0} views
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* SELLER */}
                      <td className="px-4 py-4">
                        <p className="max-w-[130px] truncate font-semibold text-[#14201C]" title={item.sellerName || item.vendorName || "Seller"}>
                          {item.sellerName || item.vendorName || "Seller"}
                        </p>
                        <p className="mt-0.5 max-w-[130px] truncate text-xs text-[#5C6B65]" title={item.sellerEmail || item.vendorEmail || ""}>
                          {item.sellerEmail || item.vendorEmail || "—"}
                        </p>
                      </td>

                      {/* PRICE */}
                      <td className="whitespace-nowrap px-4 py-4 font-bold text-[#14201C]">
                        {formatTaka(item.price)}
                      </td>

                      {/* STATUS */}
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                            STATUS_STYLES[current] || STATUS_STYLES.inactive
                          }`}
                        >
                          {current}
                        </span>
                      </td>

                      {/* FEATURED */}
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleFeature(item)}
                          aria-label={
                            item.isFeatured
                              ? `Unfeature ${item.name}`
                              : `Feature ${item.name}`
                          }
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                            item.isFeatured
                              ? "border-[#F0E0BC] bg-[#FFF9E8] text-[#AD661C] hover:bg-[#FDF1D6]"
                              : "border-[#E3DCD0] bg-white text-[#5C6B65] hover:border-[#15493A] hover:text-[#15493A]"
                          }`}
                        >
                          {isBusy(item._id, "feature") ? (
                            <Spinner className="h-3.5 w-3.5" />
                          ) : (
                            <Star
                              aria-hidden="true"
                              className={`h-3.5 w-3.5 ${
                                item.isFeatured ? "fill-[#F59E0B] text-[#F59E0B]" : ""
                              }`}
                            />
                          )}
                          {item.isFeatured ? "Featured" : "Feature"}
                        </button>
                      </td>

                      {/* DATE */}
                      <td className="whitespace-nowrap px-4 py-4 text-[#5C6B65]">
                        {formatDate(item.createdAt)}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-4 py-4">
                        <div className="ml-auto flex max-w-[250px] flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailId(item._id)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E3DCD0] bg-white px-3 py-1.5 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A]"
                          >
                            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                            View
                          </button>

                          {/* Approve — pending / rejected / inactive */}
                          {current !== "approved" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatus(item, "approved")}
                              className="inline-flex items-center gap-1 rounded-full bg-[#1D7A4C] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0F6530] disabled:opacity-50"
                            >
                              {isBusy(item._id, "status") ? (
                                <Spinner className="h-3.5 w-3.5" />
                              ) : (
                                <Check aria-hidden="true" className="h-3.5 w-3.5" />
                              )}
                              {current === "pending" ? "Approve" : "Publish"}
                            </button>
                          )}

                          {/* Reject — pending / approved */}
                          {(current === "pending" || current === "approved") && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatus(item, "rejected")}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                            >
                              <X aria-hidden="true" className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          )}

                          {/* Unpublish — approved */}
                          {current === "approved" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatus(item, "inactive")}
                              className="inline-flex items-center gap-1 rounded-full border border-[#E3DCD0] bg-white px-3 py-1.5 text-xs font-bold text-[#5C6B65] transition hover:border-[#14201C] hover:text-[#14201C] disabled:opacity-50"
                            >
                              <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                              Unpublish
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => askDelete(item)}
                            className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                          >
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                            Delete
                          </button>

                          {busy && (
                            <Spinner className="h-4 w-4 text-[#15493A]" />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* ============ LISTING DETAILS MODAL ============ */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailId(null)}
        title={detailItem?.name || "Listing details"}
        subtitle={detailItem ? `Listing #${detailItem._id}` : ""}
        maxWidth="max-w-3xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDetailId(null)}
              className={secondaryButton}
            >
              Close
            </button>
            {detailItem && (
              <>
                {detailItem.status !== "approved" && (
                  <button
                    type="button"
                    disabled={Boolean(acting)}
                    onClick={() => handleStatus(detailItem, "approved")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1D7A4C] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0F6530] disabled:opacity-60"
                  >
                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                    {detailItem.status === "pending" ? "Approve" : "Publish"}
                  </button>
                )}
                {(detailItem.status === "pending" ||
                  detailItem.status === "approved") && (
                  <button
                    type="button"
                    disabled={Boolean(acting)}
                    onClick={() => handleStatus(detailItem, "rejected")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  disabled={Boolean(acting)}
                  onClick={() => askDelete(detailItem)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                  Delete
                </button>
              </>
            )}
          </>
        }
      >
        {detailItem && (
          <div className="space-y-5">
            {/* IMAGE + SUMMARY */}
            <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
              <div className="h-44 overflow-hidden rounded-2xl bg-[#F7F4EE] ring-1 ring-[#E3DCD0]">
                {detailItem.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={detailItem.imageUrl}
                    alt={detailItem.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-[#15493A]/40">
                    <Tag aria-hidden="true" className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                      STATUS_STYLES[detailItem.status] || STATUS_STYLES.inactive
                    }`}
                  >
                    {detailItem.status || "approved"}
                  </span>
                  {detailItem.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF9E8] px-3 py-1 text-xs font-bold text-[#AD661C] ring-1 ring-[#F0E0BC]">
                      <Star
                        aria-hidden="true"
                        className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]"
                      />
                      Featured
                    </span>
                  )}
                </div>

                <p className="mt-3 text-2xl font-bold text-[#14201C]">
                  {formatTaka(detailItem.price)}
                </p>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-[#5C6B65]">
                  <MapPin aria-hidden="true" className="h-4 w-4" />
                  {detailItem.location || "No location"}
                </p>

                <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-[#5C6B65]">
                  {detailItem.description || "No description provided."}
                </p>
              </div>
            </div>

            {/* FACTS */}
            <div className="grid gap-3 sm:grid-cols-3">
              <InfoItem label="Category">
                {detailItem.category || "Others"}
              </InfoItem>
              <InfoItem label="Condition">
                {CONDITION_LABELS[detailItem.condition] ||
                  detailItem.condition ||
                  "Used"}
              </InfoItem>
              <InfoItem label="Views">{detailItem.views ?? 0}</InfoItem>
              <InfoItem label="Seller">
                {detailItem.sellerName || detailItem.vendorName || "Seller"}
              </InfoItem>
              <InfoItem label="Seller email">
                {detailItem.sellerEmail || detailItem.vendorEmail || "—"}
              </InfoItem>
              <InfoItem label="Seller ID">
                <span className="font-mono text-xs">
                  {detailItem.sellerId || detailItem.vendorId || "—"}
                </span>
              </InfoItem>
              <InfoItem label="Submitted">
                {formatDateTime(detailItem.createdAt)}
              </InfoItem>
              <InfoItem label="Last updated">
                {formatDateTime(detailItem.updatedAt)}
              </InfoItem>
              <InfoItem label="Reviewed at">
                {detailItem.reviewedAt
                  ? formatDateTime(detailItem.reviewedAt)
                  : "Not reviewed yet"}
              </InfoItem>
            </div>

            {detailItem.images?.length > 1 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                  Gallery ({detailItem.images.length} images)
                </p>
                <div className="flex flex-wrap gap-2">
                  {detailItem.images.map((image, index) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={`${image}-${index}`}
                      src={image}
                      alt={`${detailItem.name} image ${index + 1}`}
                      className="h-16 w-16 rounded-xl object-cover ring-1 ring-[#E3DCD0]"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ============ REMOVE LISTING CONFIRMATION ============ */}
      <ConfirmModal
        open={removing.open}
        title={`Remove "${removing.item?.name || "listing"}"?`}
        message="The listing is permanently deleted from the marketplace and seller's listings. This action cannot be undone."
        confirmLabel="Remove listing"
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
        {removing.item && (
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem label="Price">
              {formatTaka(removing.item.price)}
            </InfoItem>
            <InfoItem label="Seller">
              {removing.item.sellerName ||
                removing.item.vendorName ||
                "Seller"}
            </InfoItem>
            <InfoItem label="Status">{removing.item.status}</InfoItem>
            <InfoItem label="Category">
              {removing.item.category || "Others"}
            </InfoItem>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
};

export default ManageListingsPage;
