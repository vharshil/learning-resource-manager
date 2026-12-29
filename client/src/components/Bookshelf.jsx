import { DOMAINS } from '../constants.js';
import Book from './Book.jsx';

// One shelf per domain. The shelf always holds every resource; books that do
// not match the current filters are dimmed instead of removed.
export default function Bookshelf({ library, matchingIds, onOpenBook }) {
  return (
    <div className="bookshelf">
      {DOMAINS.map((domain) => {
        const books = library.filter((resource) => resource.domain === domain);
        return (
          <section key={domain} className="shelf" data-domain={domain}>
            <div className="shelf-books">
              {books.map((resource) => (
                <Book
                  key={resource.id}
                  resource={resource}
                  dimmed={!matchingIds.has(resource.id)}
                  onOpen={() => onOpenBook(resource.id)}
                />
              ))}
            </div>
            <h2 className="shelf-label">{domain}</h2>
          </section>
        );
      })}
    </div>
  );
}
