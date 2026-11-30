export default function Loading() {
  return (
    <div className="route-loading" role="status" aria-live="polite" aria-label="Loading TrustCheck page">
      <div className="route-loading__symbol" aria-hidden="true">
        <span /><span /><span />
      </div>
      <p>Preparing your view</p>
    </div>
  );
}
