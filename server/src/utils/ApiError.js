// An error that already knows which HTTP status it should become.
// `fields` optionally maps a form field to its message, e.g. { title: 'Title is required.' }
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}
