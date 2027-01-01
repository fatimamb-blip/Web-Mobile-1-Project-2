import { parsePrice } from "../../shared/money.js";

export const PAGE_SIZE = 12;

export const EMPTY_FILTERS = {
  search: "",
  categoryId: "",
  minPrice: "",
  maxPrice: "",
  available: "",
  sort: "createdAt-desc",
};

export function buildQuery(filters, page) {
  const { sort, minPrice, maxPrice, ...others } = filters;
  const [sortField, order] = sort.split("-");
  const params = new URLSearchParams({ page, limit: PAGE_SIZE, sort: sortField, order });

  for (const [name, value] of Object.entries(others)) {
    if (value.trim() !== "") params.set(name, value.trim());
  }

  for (const [name, text] of Object.entries({ minPrice, maxPrice })) {
    if (text.trim() === "") continue;
    const qepik = parsePrice(text);
    if (qepik === null) return { error: "Enter prices as numbers, for example 5 or 12.50." };
    params.set(name, qepik);
  }
  if (params.has("minPrice") && params.has("maxPrice") &&
      Number(params.get("minPrice")) > Number(params.get("maxPrice"))) {
    return { error: "The minimum price is higher than the maximum price." };
  }

  return { query: params.toString() };
}