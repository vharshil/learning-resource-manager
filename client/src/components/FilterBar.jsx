import { DIFFICULTIES, DOMAINS } from '../constants.js';
import SelectField from './SelectField.jsx';

export default function FilterBar({ filters, onChange }) {
  // Every input is named after the filter it controls, so one handler is enough.
  const handleChange = (event) =>
    onChange({ ...filters, [event.target.name]: event.target.value });

  return (
    <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <label className="field field-search">
        <span>Search by title</span>
        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder="Try “algorithms”"
        />
      </label>
      <SelectField
        label="Domain"
        name="domain"
        value={filters.domain}
        options={DOMAINS}
        placeholder="All domains"
        onChange={handleChange}
      />
      <SelectField
        label="Difficulty"
        name="difficulty"
        value={filters.difficulty}
        options={DIFFICULTIES}
        placeholder="All levels"
        onChange={handleChange}
      />
    </form>
  );
}
