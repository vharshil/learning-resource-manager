import { useState } from 'react';
import Bookshelf from './components/Bookshelf.jsx';
import FilterBar from './components/FilterBar.jsx';
import ResourceForm from './components/ResourceForm.jsx';
import ResourceList from './components/ResourceList.jsx';
import ReviewBanner from './components/ReviewBanner.jsx';
import ReviewSession from './components/ReviewSession.jsx';
import { EMPTY_FILTERS } from './constants.js';
import { useResources } from './hooks/useResources.js';

// Moves the page to a resource card and focuses it, which also highlights it.
function showCard(id) {
  const card = document.getElementById(`resource-${id}`);
  card?.scrollIntoView({ block: 'center' });
  card?.focus({ preventScroll: true });
}

export default function App() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [formOpen, setFormOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const {
    resources, library, stats, loading, error, reload, addResource, changeStatus, saveTakeaway,
  } = useResources(filters);

  async function handleAdd(input) {
    await addResource(input);
    setFormOpen(false);
    setFilters(EMPTY_FILTERS); // so an active filter cannot hide the new resource
  }

  function handleReviewClose() {
    setReviewOpen(false);
    reload(); // show the restored colours
  }

  return (
    <>
      <header className="wall">
        <div className="page">
          <div className="wall-top">
            <div>
              <h1>My learning shelf</h1>
              <p className="tagline">Finish a resource to colour its book. The colour fades as your memory does.</p>
            </div>
            <button type="button" className="button button-dark" onClick={() => setFormOpen(true)}>
              Add resource
            </button>
          </div>
          <Bookshelf
            library={library}
            matchingIds={new Set(resources.map((resource) => resource.id))}
            onOpenBook={showCard}
          />
          <div className="wall-foot">
            <p className="total" role="status">
              {stats && <><strong>{stats.completed}</strong> of {stats.total} completed</>}
            </p>
            <p className="legend">Taller books are harder. The pattern shows the type.</p>
          </div>
        </div>
      </header>

      <ReviewBanner due={stats?.due} onStart={() => setReviewOpen(true)} />

      <main className="page">
        <FilterBar filters={filters} onChange={setFilters} />
        <ResourceList
          resources={resources}
          loading={loading}
          error={error}
          filtered={Object.values(filters).some(Boolean)}
          onRetry={reload}
          onClearFilters={() => setFilters(EMPTY_FILTERS)}
          onChangeStatus={changeStatus}
          onSaveTakeaway={saveTakeaway}
        />
      </main>

      {formOpen && <ResourceForm onSubmit={handleAdd} onClose={() => setFormOpen(false)} />}
      {reviewOpen && <ReviewSession onClose={handleReviewClose} />}
    </>
  );
}
