// Quick checks in the browser so the student gets instant feedback. The server
// repeats them (see resourceValidator.js) because anyone can skip this page and
// call the API directly.
export function validateResource(values) {
  const errors = {};

  if (!values.title.trim()) errors.title = 'Title is required.';
  if (!values.description.trim()) errors.description = 'Description is required.';
  if (!values.domain) errors.domain = 'Choose a domain.';
  if (!values.difficulty) errors.difficulty = 'Choose a difficulty.';
  if (!values.resourceType) errors.resourceType = 'Choose a resource type.';
  if (!/^https?:\/\/\S+$/i.test(values.url.trim())) {
    errors.url = 'Enter a full link that starts with http:// or https://.';
  }
  return errors;
}
