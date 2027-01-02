export default function Pagination({ pagination, onPageChange }) {
  const { page, totalPages, hasNextPage, hasPreviousPage } = pagination;
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pages">
      <button disabled={!hasPreviousPage} onClick={() => onPageChange(page - 1)}>Previous</button>
      <span>Page {page} of {totalPages}</span>
      <button disabled={!hasNextPage} onClick={() => onPageChange(page + 1)}>Next</button>
    </nav>
  );
}