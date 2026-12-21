import axios from "axios";
import { Fragment, useEffect, useMemo, useState } from "react";
import { api } from "../../../utils/api";
import { extractErrorMessage } from "../../../utils/http";
import { toast } from "../../../utils/toast";
import { EmptyState } from "../../ui/EmptyState";
import { Icon } from "../../ui/Icon";
import { PageHeader } from "../../ui/PageHeader";
import { OrderDetailPanel } from "./OrderDetailPanel";
import {
  SortHeader,
  StatsBar,
  StatusBadge,
  TableSkeleton,
} from "./Orders.components";
import type {
  OrderDetails,
  OrderListItem,
  SortBy,
  SortDirection,
} from "./Orders.types";
import {
  calculateOrderStats,
  formatAmount,
  formatDate,
  formatStatusLabel,
  parseOrderDetails,
  parseOrderItem,
  sortOrders,
} from "./Orders.utils";

type LoadStatus = "loading" | "ready" | "error";

/** Rows shown per page of the table. */
const ROWS_PER_PAGE = 25;
/** The API returns at most this many orders per request. */
const FETCH_LIMIT = 100;
/** Safety stop for the fetch loop: the newest 5,000 orders. */
const MAX_FETCHES = 50;

const TABLE_COLUMN_COUNT = 6;

type LoadedOrders = {
  orders: OrderListItem[];
  total: number;
};

/**
 * Loads every order, newest first. The list endpoint is paged, and searching,
 * sorting and the totals on this page all need the whole list.
 */
async function fetchAllOrders(signal: AbortSignal): Promise<LoadedOrders> {
  const orders: OrderListItem[] = [];
  let total = 0;

  for (let page = 1; page <= MAX_FETCHES; page++) {
    const response = await api.get<{ orders?: unknown[]; total?: unknown }>(
      "/api/auth/orders",
      { params: { page, limit: FETCH_LIMIT }, signal },
    );

    const batch = Array.isArray(response.data.orders)
      ? response.data.orders
      : [];
    for (const item of batch) {
      const order = parseOrderItem(item);
      if (order) orders.push(order);
    }

    total =
      typeof response.data.total === "number"
        ? response.data.total
        : orders.length;

    if (batch.length < FETCH_LIMIT || page * FETCH_LIMIT >= total) break;
  }

  return { orders, total: Math.max(total, orders.length) };
}

const Orders = () => {
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortBy>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [loadingDetailsId, setLoadingDetailsId] = useState<string | null>(null);
  const [orderDetailsCache, setOrderDetailsCache] = useState<
    Record<string, OrderDetails>
  >({});

  // ── Data fetching ───────────────────────────────────────────────────

  useEffect(() => {
    const controller = new AbortController();

    fetchAllOrders(controller.signal)
      .then((loaded) => {
        setOrders(loaded.orders);
        setTotalOrders(loaded.total);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (axios.isCancel(error)) return;
        setLoadError(extractErrorMessage(error, "Couldn't load the orders."));
        setStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  const reloadOrders = () => {
    setStatus("loading");
    setExpandedOrderId(null);
    setOrderDetailsCache({});
    setAttempt((current) => current + 1);
  };

  const loadOrderDetails = async (orderId: string) => {
    setLoadingDetailsId(orderId);

    try {
      const response = await api.get<{ order?: unknown }>(
        `/api/auth/orders/${orderId}`,
      );
      const details = parseOrderDetails(response.data.order);
      if (!details) throw new Error("The server sent back an unexpected reply.");
      setOrderDetailsCache((prev) => ({ ...prev, [orderId]: details }));
    } catch (error) {
      toast.error(extractErrorMessage(error, "Couldn't load that order."));
    } finally {
      setLoadingDetailsId((current) => (current === orderId ? null : current));
    }
  };

  // ── Interaction handlers ────────────────────────────────────────────

  const toggleOrderDetails = (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!orderDetailsCache[orderId]) void loadOrderDetails(orderId);
  };

  const copyOrderId = async (orderId: string) => {
    try {
      await navigator.clipboard.writeText(orderId);
      toast.success("Order ID copied.");
    } catch {
      toast.error("Your browser blocked copying. Select the ID and copy it by hand.");
    }
  };

  const handleColumnSort = (column: SortBy) => {
    if (sortBy === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      // Names read best A→Z; dates and amounts are most useful biggest first.
      setSortDirection(
        column === "customerName" || column === "serviceName" ? "asc" : "desc",
      );
    }
    setPage(1);
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const changeStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setPage(1);
  };

  // ── Derived data ────────────────────────────────────────────────────

  const stats = useMemo(() => calculateOrderStats(orders), [orders]);

  const statusOptions = useMemo(() => {
    const statuses = new Set<string>();
    for (const order of orders) {
      const value = order.paymentStatus.trim().toLowerCase();
      if (value) statuses.add(value);
    }
    return Array.from(statuses).sort((a, b) => a.localeCompare(b));
  }, [orders]);

  const matchingOrders = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" ||
        order.paymentStatus.trim().toLowerCase() === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return [
        order.customerName,
        order.customerEmail,
        order.serviceName,
        order.paymentStatus,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    return sortOrders(filtered, sortBy, sortDirection);
  }, [orders, query, sortBy, sortDirection, statusFilter]);

  const hasActiveFilters = query.trim().length > 0 || statusFilter !== "all";
  const pageCount = Math.max(1, Math.ceil(matchingOrders.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const firstRow = (currentPage - 1) * ROWS_PER_PAGE;
  const pageOrders = matchingOrders.slice(firstRow, firstRow + ROWS_PER_PAGE);
  const notAllLoaded = status === "ready" && orders.length < totalOrders;

  const sortProps = { sortBy, sortDirection, onSort: handleColumnSort };

  // ── Render ──────────────────────────────────────────────────────────

  return (
    <>
      <PageHeader
        title="Orders"
        description="Payments taken through the website checkout. Select an order to see its details."
        actions={
          <button
            type="button"
            className="cms-btn-secondary"
            onClick={reloadOrders}
            disabled={status === "loading"}
          >
            {status === "loading" ? (
              <span className="cms-spinner" aria-hidden="true" />
            ) : (
              <Icon name="refresh" size={16} />
            )}
            Refresh
          </button>
        }
      />

      {status === "ready" && orders.length > 0 && (
        <StatsBar stats={stats} totalOrders={totalOrders} />
      )}

      <section className="cms-card" aria-label="Order list">
        {/* Search and filter */}
        <div className="flex flex-wrap items-center gap-3 border-b border-cms-border p-4">
          <div className="cms-input-affix min-w-52 flex-1 sm:max-w-xs">
            <span className="cms-input-prefix" aria-hidden="true">
              <Icon name="search" size={16} />
            </span>
            <input
              type="search"
              className="cms-input"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              placeholder="Search name, email or service"
              aria-label="Search orders"
            />
          </div>

          <select
            className="cms-input w-auto"
            value={statusFilter}
            onChange={(event) => changeStatusFilter(event.target.value)}
            aria-label="Filter by payment status"
          >
            <option value="all">All statuses</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {formatStatusLabel(option)}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="cms-btn-ghost"
              onClick={clearFilters}
            >
              <Icon name="x" size={16} />
              Clear
            </button>
          )}

          {status === "ready" && (
            <p
              className="m-0 ml-auto text-sm text-cms-text-subtle"
              aria-live="polite"
            >
              {hasActiveFilters
                ? `${matchingOrders.length.toLocaleString("en-GB")} of ${orders.length.toLocaleString("en-GB")} orders`
                : `${orders.length.toLocaleString("en-GB")} ${orders.length === 1 ? "order" : "orders"}`}
            </p>
          )}
        </div>

        {notAllLoaded && (
          <p className="m-0 border-b border-cms-border bg-cms-warning-soft px-4 py-2 text-sm text-cms-warning">
            Showing the newest {orders.length.toLocaleString("en-GB")} of{" "}
            {totalOrders.toLocaleString("en-GB")} orders.
          </p>
        )}

        {status === "loading" && <TableSkeleton />}

        {status === "error" && (
          <EmptyState
            tone="error"
            icon="alert"
            title="Couldn't load the orders"
            text={loadError}
            action={
              <button
                type="button"
                className="cms-btn-secondary"
                onClick={reloadOrders}
              >
                <Icon name="refresh" size={16} />
                Try again
              </button>
            }
          />
        )}

        {status === "ready" && orders.length === 0 && (
          <EmptyState
            icon="orders"
            title="No orders yet"
            text="When a customer pays through the website, their order appears here."
          />
        )}

        {status === "ready" && orders.length > 0 && matchingOrders.length === 0 && (
          <EmptyState
            icon="search"
            title="No orders match"
            text="Try a different search, or clear the filters to see every order."
            action={
              <button
                type="button"
                className="cms-btn-secondary"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            }
          />
        )}

        {status === "ready" && pageOrders.length > 0 && (
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <SortHeader
                    column="customerName"
                    label="Customer"
                    {...sortProps}
                  />
                  <SortHeader
                    column="serviceName"
                    label="Service"
                    className="hidden lg:table-cell"
                    {...sortProps}
                  />
                  <SortHeader
                    column="amountTotal"
                    label="Amount"
                    {...sortProps}
                  />
                  <SortHeader
                    column="createdAt"
                    label="Date"
                    className="hidden xl:table-cell"
                    {...sortProps}
                  />
                  <th scope="col" className="hidden sm:table-cell">
                    Status
                  </th>
                  <th scope="col">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>

              <tbody>
                {pageOrders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  const isRowLoading = loadingDetailsId === order.id;
                  const panelId = `order-panel-${order.id}`;
                  // An open row and its panel read as one block.
                  const cellBorder = isExpanded ? "border-b-0" : "";

                  return (
                    <Fragment key={order.id}>
                      {/* Clicking anywhere on the row opens it; the button at
                          the end does the same for keyboard users. */}
                      <tr
                        className={`cursor-pointer transition-colors ${
                          isExpanded
                            ? "bg-cms-primary-soft/50"
                            : "hover:bg-cms-surface-soft"
                        }`}
                        onClick={() => toggleOrderDetails(order.id)}
                      >
                        {/* On phones this cell takes the spare width and
                            long names and emails are cut short with "…". */}
                        <td
                          className={`max-sm:w-full max-sm:max-w-0 ${cellBorder}`}
                        >
                          <p className="m-0 truncate font-medium">
                            {order.customerName}
                          </p>
                          <p className="m-0 truncate text-xs text-cms-text-subtle">
                            {order.customerEmail}
                          </p>
                          {/* Below xl there is no Date column: it sits here. */}
                          <p className="m-0 truncate text-xs text-cms-text-subtle xl:hidden">
                            {formatDate(order.createdAt)}
                          </p>
                        </td>

                        <td
                          className={`hidden text-cms-text-muted lg:table-cell ${cellBorder}`}
                        >
                          {order.serviceName}
                        </td>

                        <td
                          className={`font-medium whitespace-nowrap tabular-nums ${
                            cellBorder
                          }`}
                        >
                          {formatAmount(order.amountTotal, order.currency)}
                          {/* Phones have no Status column: the badge sits here. */}
                          <div className="mt-1 sm:hidden">
                            <StatusBadge status={order.paymentStatus} />
                          </div>
                        </td>

                        <td
                          className={`hidden whitespace-nowrap text-cms-text-muted xl:table-cell ${
                            cellBorder
                          }`}
                        >
                          {formatDate(order.createdAt)}
                        </td>

                        <td className={`hidden sm:table-cell ${cellBorder}`}>
                          <StatusBadge status={order.paymentStatus} />
                        </td>

                        <td
                          className={`w-12 text-right ${
                            cellBorder
                          }`}
                        >
                          <button
                            type="button"
                            className="cms-icon-btn"
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleOrderDetails(order.id);
                            }}
                            aria-expanded={isExpanded}
                            aria-controls={panelId}
                            aria-label={`${isExpanded ? "Hide" : "Show"} details for ${order.customerName}`}
                          >
                            <Icon
                              name="chevron-down"
                              size={18}
                              className={`transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr id={panelId} className="bg-cms-primary-soft/50">
                          <td colSpan={TABLE_COLUMN_COUNT} className="pt-1 pb-5">
                            <OrderDetailPanel
                              details={orderDetailsCache[order.id] ?? null}
                              isLoading={isRowLoading}
                              onCopyId={copyOrderId}
                              onRetry={() => void loadOrderDetails(order.id)}
                            />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {status === "ready" && matchingOrders.length > ROWS_PER_PAGE && (
          <nav
            className="flex flex-wrap items-center justify-between gap-3 border-t border-cms-border px-4 py-3"
            aria-label="Order pages"
          >
            <p className="m-0 text-sm text-cms-text-subtle">
              Showing {firstRow + 1}–{firstRow + pageOrders.length} of{" "}
              {matchingOrders.length.toLocaleString("en-GB")}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="cms-btn-secondary cms-btn-sm"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                <Icon name="chevron-left" size={14} />
                Previous
              </button>
              <span className="text-sm text-cms-text-muted">
                Page {currentPage} of {pageCount}
              </span>
              <button
                type="button"
                className="cms-btn-secondary cms-btn-sm"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= pageCount}
              >
                Next
                <Icon name="chevron-right" size={14} />
              </button>
            </div>
          </nav>
        )}
      </section>
    </>
  );
};

export default Orders;
