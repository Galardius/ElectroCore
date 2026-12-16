/**
 * Delayed Neumorphic route skeleton shown only if a lazy page chunk takes
 * longer than 120ms to load, avoiding flicker on fast cached transitions.
 */
export function RouteLoadingFallback() {
  return (
    <div className="route-skeleton" aria-busy="true" aria-live="polite">
      <div className="route-skeleton-header">
        <div className="u-inset-sm skeleton-bar skeleton-bar--title" />
        <div className="u-inset-sm skeleton-bar skeleton-bar--sub" />
      </div>

      <div className="u-card route-skeleton-card">
        <div className="u-inset-sm skeleton-bar skeleton-bar--wide" />
        <div className="route-skeleton-rows">
          <div className="u-inset-sm skeleton-bar skeleton-bar--row" />
          <div className="u-inset-sm skeleton-bar skeleton-bar--row" />
          <div className="u-inset-sm skeleton-bar skeleton-bar--row" />
        </div>
      </div>
    </div>
  );
}
