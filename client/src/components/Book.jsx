import { describeMemory } from '../utils/describeMemory.js';

// A book spine. Height = difficulty, pattern = resource type, and the colour
// rises from the bottom to the level of `memory` (0 to 1, null when pending).
export default function Book({ resource, dimmed, onOpen }) {
  const { title, difficulty, resourceType, memory } = resource;
  const progress = memory === null ? 'Pending' : describeMemory(resource);

  return (
    <button
      type="button"
      className="book"
      data-difficulty={difficulty}
      disabled={dimmed}
      onClick={onOpen}
      title={`${title}: ${difficulty} ${resourceType}`}
      aria-label={`${title}. ${progress}. Go to details`}
    >
      <span className="ink" data-type={resourceType} style={{ height: `${(memory ?? 0) * 100}%` }} />
      <span className="book-title">{title}</span>
    </button>
  );
}
