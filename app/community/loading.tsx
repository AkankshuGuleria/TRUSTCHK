export default function Loading() {
  return (
    <div className="container community-loading" role="status">
      <div aria-hidden="true">
        <div className="loading-line loading-line-title" />
        <div className="loading-line loading-line-copy" />
      </div>
      <div className="community-loading-grid" aria-hidden="true">
        <div className="community-loading-feed">
          <div className="loading-search" />
          {Array.from({ length: 4 }, (_, index) => (
            <div className="loading-line loading-post" key={index} />
          ))}
        </div>
        <div className="community-loading-aside">
          <div className="loading-line loading-post" />
          <div className="loading-line loading-post" />
        </div>
      </div>
      <span className="sr-only">Loading community posts and reports</span>
    </div>
  );
}
