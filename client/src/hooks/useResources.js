import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/resources.js';
import { useDebounce } from './useDebounce.js';

// Holds all server data for the page: the list, the totals, and the functions
// that change them. App.jsx only has to display what this returns.
export function useResources(filters) {
  const [resources, setResources] = useState([]); // matches the filters, shown as cards
  const [library, setLibrary] = useState([]); // everything, shown on the shelf
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  const { domain, difficulty } = filters;
  const search = useDebounce(filters.search.trim());

  // Increasing the counter makes the effects below run again.
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  // Load the list when a filter changes or a reload is requested.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    api.fetchResources({ search, domain, difficulty }, controller.signal)
      .then((data) => {
        setResources(data);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      });

    // If the filters change again first, cancel this request. Otherwise a slow
    // old response could arrive last and overwrite the newer one.
    return () => controller.abort();
  }, [search, domain, difficulty, reloadCount]);

  // The shelf and the totals cover everything, so they ignore the filters.
  useEffect(() => {
    // The first effect already reports a failed connection, so stay quiet here.
    api.fetchResources({}).then((data) => setLibrary(data.reverse())).catch(() => {}); // oldest first
    api.fetchStats().then(setStats).catch(() => {});
  }, [reloadCount]);

  async function addResource(input) {
    await api.createResource(input); // the form catches and shows any error
    reload();
  }

  // Swap in the updated resource in both the cards and the shelf.
  function replaceItem(updated) {
    const swap = (items) => items.map((item) => (item.id === updated.id ? updated : item));
    setResources(swap);
    setLibrary(swap);
  }

  async function changeStatus(id, status) {
    replaceItem(await api.updateStatus(id, status));
    api.fetchStats().then(setStats).catch(() => {});
  }

  async function saveTakeaway(id, takeaway) {
    replaceItem(await api.updateTakeaway(id, takeaway));
  }

  return {
    resources, library, stats, loading, error, reload, addResource, changeStatus, saveTakeaway,
  };
}
