/** Placeholder shown while a page's code or its content is loading. */
export function PageSkeleton({ withHeader = true }: { withHeader?: boolean }) {
  return (
    <div role="status" aria-label="Loading">
      {withHeader && (
        <div className="mb-6 space-y-2">
          <div className="cms-skeleton h-7 w-48" />
          <div className="cms-skeleton h-4 w-80 max-w-full" />
        </div>
      )}
      <div className="space-y-3">
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className="cms-card flex items-center gap-4 px-5 py-4"
            style={{ opacity: 1 - row * 0.18 }}
          >
            <div className="flex-1 space-y-2">
              <div className="cms-skeleton h-4 w-40" />
              <div className="cms-skeleton h-3 w-64 max-w-full" />
            </div>
            <div className="cms-skeleton h-4 w-4" />
          </div>
        ))}
      </div>
    </div>
  );
}
