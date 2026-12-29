import { useState } from 'react';

// The student's one-line summary of a resource. It becomes the answer that is
// revealed during a review.
export default function TakeawayNote({ takeaway, editing, onEditingChange, onSave }) {
  const [text, setText] = useState(takeaway ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(text);
      onEditingChange(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setText(takeaway ?? '');
    setError('');
    onEditingChange(false);
  }

  if (!editing) {
    return (
      <>
        {takeaway && <p className="takeaway">{takeaway}</p>}
        <button type="button" className="link-button" onClick={() => onEditingChange(true)}>
          {takeaway ? 'Edit takeaway' : 'Add a takeaway'}
        </button>
      </>
    );
  }

  return (
    <form className="takeaway-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>What is the one thing you want to remember?</span>
        <textarea
          rows={2}
          maxLength={300}
          value={text}
          onChange={(event) => setText(event.target.value)}
          autoFocus
        />
        {error && <span className="field-error" role="alert">{error}</span>}
      </label>
      <div className="button-row">
        <button type="submit" className="button button-dark" disabled={saving}>Save takeaway</button>
        <button type="button" className="button" onClick={handleCancel}>Not now</button>
      </div>
    </form>
  );
}
