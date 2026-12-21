import type { ReactNode } from "react";
import { Icon } from "../../ui/Icon";
import type { OrderDetails } from "./Orders.types";
import {
  formatAmount,
  formatBillingAddress,
  formatDate,
  getRawNumber,
  getRawString,
  getStripePaymentUrl,
  getStripeReceiptUrl,
} from "./Orders.utils";

// ── One labelled value ────────────────────────────────────────────────────

type DetailProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

const Detail = ({ label, children, className = "" }: DetailProps) => (
  <div className={className}>
    <dt className="text-xs text-cms-text-subtle">{label}</dt>
    <dd className="m-0 mt-0.5 text-sm font-medium wrap-break-word text-cms-text">
      {children}
    </dd>
  </div>
);

// ── Main component ────────────────────────────────────────────────────────

type OrderDetailPanelProps = {
  details: OrderDetails | null;
  isLoading: boolean;
  onCopyId: (id: string) => void;
  onRetry: () => void;
};

export const OrderDetailPanel = ({
  details,
  isLoading,
  onCopyId,
  onRetry,
}: OrderDetailPanelProps) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-1 text-sm text-cms-text-muted">
        <span className="cms-spinner text-cms-primary" aria-hidden="true" />
        Loading the order…
      </div>
    );
  }

  if (!details) {
    return (
      <div className="flex flex-wrap items-center gap-3 py-1 text-sm text-cms-text-muted">
        Couldn't load this order.
        <button
          type="button"
          className="cms-btn-secondary cms-btn-sm"
          onClick={onRetry}
        >
          <Icon name="refresh" size={14} />
          Try again
        </button>
      </div>
    );
  }

  const { raw } = details;

  const phone = getRawString(raw, "customerPhone");
  // Both links are on stripe.com: the customer's receipt when the webhook
  // saved one, otherwise the payment's page in the Stripe Dashboard.
  const receiptUrl = getStripeReceiptUrl(raw);
  const stripePaymentUrl = getStripePaymentUrl(raw);
  const paymentIntentId = getRawString(raw, "stripePaymentIntentId");
  const processingFee = getRawNumber(raw, "processingFee");
  const billingAddress = formatBillingAddress(raw);
  const hasEmail = details.customerEmail.includes("@");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="m-0 text-base font-semibold text-cms-text">
            {details.customerName}
          </p>
          <p className="m-0 mt-0.5 flex flex-wrap gap-x-3 text-sm">
            {hasEmail ? (
              <a href={`mailto:${details.customerEmail}`} className="cms-link">
                {details.customerEmail}
              </a>
            ) : (
              <span className="text-cms-text-muted">
                {details.customerEmail}
              </span>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                className="cms-link"
              >
                {phone}
              </a>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {receiptUrl ? (
            <a
              href={receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cms-btn-secondary cms-btn-sm"
            >
              View receipt
              <Icon name="external" size={14} />
            </a>
          ) : (
            stripePaymentUrl && (
              <a
                href={stripePaymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cms-btn-secondary cms-btn-sm"
                title="Opens this payment in the Stripe Dashboard, where its receipt can be viewed or re-sent"
              >
                View in Stripe
                <Icon name="external" size={14} />
              </a>
            )
          )}

          <button
            type="button"
            className="cms-btn-secondary cms-btn-sm"
            onClick={() => onCopyId(details.id)}
          >
            <Icon name="copy" size={14} />
            Copy order ID
          </button>
        </div>
      </div>

      <dl className="m-0 grid gap-x-6 gap-y-4 rounded-md border border-cms-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Detail label="Service" className="sm:col-span-2 lg:col-span-4">
          {details.serviceName}
        </Detail>

        <Detail label="Service price">
          {formatAmount(details.serviceAmount, details.currency)}
        </Detail>
        <Detail label="Card processing fee">
          {processingFee !== null
            ? formatAmount(processingFee, details.currency)
            : "Not recorded"}
        </Detail>
        <Detail label="Total charged">
          {formatAmount(details.amountTotal, details.currency)}
        </Detail>
        <Detail label="Currency">{details.currency ?? "Not recorded"}</Detail>

        <Detail label="Ordered">{formatDate(details.createdAt)}</Detail>
        <Detail label="Last updated">{formatDate(details.updatedAt)}</Detail>

        {billingAddress && (
          <Detail label="Billing address" className="sm:col-span-2">
            {billingAddress}
          </Detail>
        )}

        {paymentIntentId && (
          <Detail
            label="Stripe payment ID"
            className="sm:col-span-2 lg:col-span-4"
          >
            <span className="font-mono text-xs font-normal break-all">
              {paymentIntentId}
            </span>
          </Detail>
        )}
      </dl>
    </div>
  );
};
