import { useState } from "react";
import { ErrorMessage, Loading } from "../../shared/Status.jsx";
import { useApi } from "../../shared/useApi.js";
import { buildQuery, EMPTY_FILTERS } from "./buildQuery.js";
import Filters from "./Filters.jsx";
import ListingCard from "./ListingCard.jsx";
import Pagination from "./Pagination.jsx";

export default function DiscoveryPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const { data: categories } = useApi("/categories");
  const { query, error: filterError } = buildQuery(filters, page);
  const { data: listings, pagination, loading, error, reload } = useApi(query ? "/listings?" + query : null);

  function changeFilter(name, value) {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  }

  function reset() {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  return (
    <>
      <h1>Discover</h1>
      <Filters filters={filters} categories={categories ?? []} onChange={changeFilter} onReset={reset} />

      <section className="results" aria-label="Results">
        {filterError && <p className="field-error" role="alert">{filterError}</p>}
        {loading && <Loading />}
        {error && <ErrorMessage message={error.message} onRetry={reload} />}
        {listings && (
          <>
            <p role="status">
              {pagination.totalItems === 0
                ? "No listings match your search. Try fewer filters."
                : `${pagination.totalItems} listings found`}
            </p>
            <div className="cards">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  category={categories?.find((c) => c.id === listing.categoryId)?.name}
                />
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </section>
    </>
  );
}