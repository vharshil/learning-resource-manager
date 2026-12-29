import { useState } from 'react';
import { describeMemory } from '../utils/describeMemory.js';
import TakeawayNote from './TakeawayNote.jsx';

export default function ResourceItem({ resource, onChangeStatus, onSaveTakeaway }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editingNote, setEditingNote] = useState(false);
  const completed = resource.status === 'completed';

  async function toggleStatus() {
    setSaving(true);
    setError('');
    try {
      await onChangeStatus(resource.id, completed ? 'pending' : 'completed');
      // Best moment to write a takeaway: right after finishing.
      setEditingNote(!completed && !resource.takeaway);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <li id={`resource-${resource.id}`} tabIndex={-1} className="resource" data-domain={resource.domain}>
      <span className="resource-edge" aria-hidden="true">
        <span className="ink" data-type={resource.resourceType} style={{ height: `${(resource.memory ?? 0) * 100}%` }} />
      </span>
      <div className="resource-body">
        <h3>
          {/* noreferrer stops the opened site from seeing or controlling this tab */}
          <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}</a>
        </h3>
        <p className="resource-description">{resource.description}</p>
        <p className="resource-meta">
          <span className="resource-domain">{resource.domain}</span>
          <span>{resource.difficulty}</span>
          <span>{resource.resourceType}</span>
        </p>
        {completed && (
          <>
            <p className="resource-memory">{describeMemory(resource)}</p>
            <TakeawayNote
              takeaway={resource.takeaway}
              editing={editingNote}
              onEditingChange={setEditingNote}
              onSave={(text) => onSaveTakeaway(resource.id, text)}
            />
          </>
        )}
      </div>
      <div className="resource-status">
        <span className="status-label">{completed ? 'Completed' : 'Pending'}</span>
        <button
          type="button"
          className="button"
          onClick={toggleStatus}
          disabled={saving}
          aria-label={`Mark ${resource.title} as ${completed ? 'pending' : 'completed'}`}
        >
          {completed ? 'Mark as pending' : 'Mark as completed'}
        </button>
        {error && <span className="field-error" role="alert">{error}</span>}
      </div>
    </li>
  );
}
