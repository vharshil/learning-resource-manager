import ResourceItem from './ResourceItem.jsx';

// Decides which state to show: error, first load, empty, or the list itself.
export default function ResourceList({
  resources, loading, error, filtered, onRetry, onClearFilters, onChangeStatus, onSaveTakeaway,
}) {
  if (error) {
    return (
      <div className="notice" role="alert">
        <p>{error}</p>
        <button type="button" className="button" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (loading && resources.length === 0) {
    return <p className="notice" role="status">Loading resources…</p>;
  }

  if (resources.length === 0) {
    return (
      <div className="notice" role="status">
        <p>{filtered ? 'No resources match these filters.' : 'No resources yet. Add your first one above.'}</p>
        {filtered && (
          <button type="button" className="button" onClick={onClearFilters}>Clear filters</button>
        )}
      </div>
    );
  }

  return (
    <section aria-label="Resource details" aria-busy={loading}>
      <p className="result-count" role="status">
        {resources.length} {resources.length === 1 ? 'resource' : 'resources'}
      </p>
      <ul className="resource-list">
        {resources.map((resource) => (
          <ResourceItem
            key={resource.id}
            resource={resource}
            onChangeStatus={onChangeStatus}
            onSaveTakeaway={onSaveTakeaway}
          />
        ))}
      </ul>
    </section>
  );
}
