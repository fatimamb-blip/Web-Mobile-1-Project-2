export default function TransactionHistory({ history = [] }) {
  return (
    <section>
      <h3>Status History</h3>

      {history.length === 0 ? (
        <p>No status history available.</p>
      ) : (
        <ol>
          {history.map((entry, index) => (
            <li key={entry.id ?? `${entry.status}-${index}`}>
              <strong>{entry.status}</strong>

              {entry.changedAt && (
                <> - {new Date(entry.changedAt).toLocaleString()}</>
              )}

              {entry.reason && (
                <p>Reason: {entry.reason}</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}