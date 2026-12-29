// A labelled dropdown, used by both the filters and the form.
export default function SelectField({ label, name, value, options, placeholder, error, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select name={name} value={value} onChange={onChange} aria-invalid={Boolean(error)}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}
