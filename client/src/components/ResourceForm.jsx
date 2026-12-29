import { useEffect, useRef, useState } from 'react';
import { DIFFICULTIES, DOMAINS, RESOURCE_TYPES } from '../constants.js';
import { validateResource } from '../utils/validateResource.js';
import SelectField from './SelectField.jsx';

const EMPTY_FORM = {
  title: '', description: '', domain: '', difficulty: '', resourceType: '', url: '',
};

export default function ResourceForm({ onSubmit, onClose }) {
  const dialogRef = useRef(null);
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // The native <dialog> gives us focus trapping and closing with Esc.
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setFormError('');

    const problems = validateResource(values);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setSaving(true);
    try {
      await onSubmit(values); // on success the parent closes this form
    } catch (err) {
      // The server checks again and can reject things only it knows about,
      // such as a URL that is already saved.
      if (err.fields) setErrors(err.fields);
      else setFormError(err.message);
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="form-title" onCancel={(event) => {
      event.preventDefault(); // let React close it by unmounting
      onClose();
    }}>
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="form-title">Add resource</h2>
        {formError && <p className="form-error" role="alert">{formError}</p>}

        <label className="field">
          <span>Title</span>
          <input name="title" value={values.title} onChange={handleChange} maxLength={150} aria-invalid={Boolean(errors.title)} />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </label>

        <label className="field">
          <span>Description</span>
          <textarea name="description" rows={3} value={values.description} onChange={handleChange} maxLength={1000} aria-invalid={Boolean(errors.description)} />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </label>

        <label className="field">
          <span>URL</span>
          <input type="url" name="url" placeholder="https://" value={values.url} onChange={handleChange} aria-invalid={Boolean(errors.url)} />
          {errors.url && <span className="field-error">{errors.url}</span>}
        </label>

        <div className="field-row">
          <SelectField label="Domain" name="domain" value={values.domain} options={DOMAINS} placeholder="Choose" error={errors.domain} onChange={handleChange} />
          <SelectField label="Difficulty" name="difficulty" value={values.difficulty} options={DIFFICULTIES} placeholder="Choose" error={errors.difficulty} onChange={handleChange} />
          <SelectField label="Type" name="resourceType" value={values.resourceType} options={RESOURCE_TYPES} placeholder="Choose" error={errors.resourceType} onChange={handleChange} />
        </div>

        <div className="dialog-actions">
          <button type="button" className="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-dark" disabled={saving}>
            {saving ? 'Adding…' : 'Add resource'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
