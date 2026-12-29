import { useEffect, useRef, useState } from 'react';
import { fetchDueReviews, submitReview } from '../api/resources.js';

// Goes through the due resources one at a time: recall first, then reveal the
// note, then say honestly whether you remembered.
export default function ReviewSession({ onClose }) {
  const dialogRef = useRef(null);
  const [queue, setQueue] = useState(null); // null = still loading
  const [position, setPosition] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    fetchDueReviews().then(setQueue).catch((err) => setError(err.message));
    return () => dialog.close();
  }, []);

  async function answer(remembered) {
    setSaving(true);
    setError('');
    try {
      await submitReview(queue[position].id, remembered);
      setPosition(position + 1);
      setRevealed(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const resource = queue?.[position];
  const finished = queue && !resource;

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="review-title" onCancel={(event) => {
      event.preventDefault();
      onClose();
    }}>
      <div className="review">
        {!queue && !error && <h2 id="review-title">Loading your review…</h2>}
        {error && <p className="form-error" role="alert">{error}</p>}

        {finished && (
          <>
            <h2 id="review-title">You are all caught up</h2>
            <p>Topics you remembered will come back after a longer gap. Forgotten ones return tomorrow.</p>
          </>
        )}

        {resource && (
          <>
            <p className="review-step">{position + 1} of {queue.length}, {resource.domain}</p>
            <h2 id="review-title">{resource.title}</h2>
            {!revealed ? (
              <>
                <p>What do you remember about this? Say it in your own words before you look.</p>
                <button type="button" className="button button-dark" onClick={() => setRevealed(true)}>
                  Show my takeaway
                </button>
              </>
            ) : (
              <>
                <p className="review-note">
                  {resource.takeaway ?? 'You did not save a takeaway. Open the resource to check yourself.'}
                </p>
                <a href={resource.url} target="_blank" rel="noreferrer">Open the resource</a>
                <div className="button-row">
                  <button type="button" className="button button-dark" disabled={saving} onClick={() => answer(true)}>
                    I remembered
                  </button>
                  <button type="button" className="button" disabled={saving} onClick={() => answer(false)}>
                    I forgot
                  </button>
                </div>
              </>
            )}
          </>
        )}

        <div className="dialog-actions">
          <button type="button" className="button" onClick={onClose}>{finished ? 'Done' : 'Close'}</button>
        </div>
      </div>
    </dialog>
  );
}
