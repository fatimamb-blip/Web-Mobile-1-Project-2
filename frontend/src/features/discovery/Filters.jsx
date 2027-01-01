import { SCENARIOS } from "../../shared/scenario.js";
import { useUser } from "../../shared/UserContext.jsx";

const SORT_OPTIONS = [
  { value: "createdAt-desc", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title-asc", label: "Title: A to Z" },
  { value: "updatedAt-desc", label: "Recently updated" },
];

export default function Filters({ filters, categories, onChange, onReset }) {
  const { scenario } = useUser();
  const change = (event) => onChange(event.target.name, event.target.value);

  return (
    <form className="filters" onSubmit={(e) => e.preventDefault()}>
      <label className="wide">
        Search
        <input name="search" type="search" placeholder="Title or description" value={filters.search} onChange={change} />
      </label>
      <label>
        Category
        <select name="categoryId" value={filters.categoryId} onChange={change}>
          <option value="">All</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label>
        Min price (AZN)
        <input name="minPrice" inputMode="decimal" value={filters.minPrice} onChange={change} />
      </label>
      <label>
        Max price (AZN)
        <input name="maxPrice" inputMode="decimal" value={filters.maxPrice} onChange={change} />
      </label>
      <label>
        Availability
        <select name="available" value={filters.available} onChange={change}>
          <option value="">All</option>
          <option value="true">Available</option>
          <option value="false">Not available</option>
        </select>
      </label>

      {SCENARIOS[scenario].filters.map((filter) => (
        <label key={filter.name}>
          {filter.label}
          {filter.type === "select" ? (
            <select name={filter.name} value={filters[filter.name] ?? ""} onChange={change}>
              <option value="">Any</option>
              {filter.options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          ) : (
            <input name={filter.name} type={filter.type} value={filters[filter.name] ?? ""} onChange={change} />
          )}
        </label>
      ))}

      <label>
        Sort by
        <select name="sort" value={filters.sort} onChange={change}>
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <button type="button" onClick={onReset}>Reset</button>
    </form>
  );
}