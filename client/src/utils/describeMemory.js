const DAY_MS = 24 * 60 * 60 * 1000;

// Example: "Memory about 82%, review in 2 days"
export function describeMemory({ memory, nextReviewAt }) {
  const days = Math.ceil((new Date(nextReviewAt) - Date.now()) / DAY_MS);
  const when = days <= 0 ? 'review due now' : `review in ${days} ${days === 1 ? 'day' : 'days'}`;
  return `Memory about ${Math.round(memory * 100)}%, ${when}`;
}
