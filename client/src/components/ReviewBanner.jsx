export default function ReviewBanner({ due, onStart }) {
  if (!due) return null;

  return (
    <div className="review-banner">
      <p>
        <strong>{due === 1 ? '1 book is losing its colour.' : `${due} books are losing their colour.`}</strong>{' '}
        Recall {due === 1 ? 'it' : 'them'} to ink {due === 1 ? 'it' : 'them'} back in.
      </p>
      <button type="button" className="button button-light" onClick={onStart}>Start review</button>
    </div>
  );
}
