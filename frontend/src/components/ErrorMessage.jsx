export default function ErrorMessage({
  message = "Something went wrong.",
  onRetry
}) {
  return (
    <div role="alert">
      <p>{message}</p>

      {onRetry && (
        <button onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}