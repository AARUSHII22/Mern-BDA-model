// ── Base Skeleton ─────────────────────────────────────────────────────────────
const Skeleton = ({ width = '100%', height = '1rem', className = '' }) => (
  <div
    className={`animate-pulse bg-gray-200 rounded ${className}`}
    style={{ width, height }}
  />
);

// ── Card Skeleton ─────────────────────────────────────────────────────────────
export const SkeletonCard = () => (
  <div className="card">
    <Skeleton height="1rem" className="mb-3" />
    <Skeleton width="75%" height="1rem" className="mb-3" />
    <Skeleton width="50%" height="1rem" />
  </div>
);

// ── Table Skeleton ────────────────────────────────────────────────────────────
const CELL_WIDTHS = ['40%', '20%', '15%', '10%', '10%', '5%'];

export const SkeletonTable = () => (
  <div className="space-y-3">
    {Array.from({ length: 5 }).map((_, rowIdx) => (
      <div key={rowIdx} className="flex items-center gap-4 px-2 py-1">
        {CELL_WIDTHS.map((w, colIdx) => (
          <Skeleton key={colIdx} width={w} height="0.875rem" />
        ))}
      </div>
    ))}
  </div>
);

// ── Kanban Card Skeleton ──────────────────────────────────────────────────────
export const SkeletonKanbanCard = () => (
  <div className="card">
    <Skeleton height="0.875rem" className="mb-2" />
    <Skeleton width="70%" height="0.875rem" className="mb-4" />
    <div className="flex items-center gap-2">
      <Skeleton width="1.75rem" height="1.75rem" className="!rounded-full flex-shrink-0" />
      <Skeleton width="60%" height="0.75rem" />
    </div>
  </div>
);

export default Skeleton;
