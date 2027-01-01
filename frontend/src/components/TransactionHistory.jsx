export default function TransactionHistory({ history = [] }) {
  return (
    <section>
      <h3>Status history</h3>
      <ol>
        {history.map((item, index) => (
          <li key={`${item.status}-${index}`}>
            {item.status}
            {item.changedAt && ` (${new Date(item.changedAt).toLocaleString()})`}
            {item.reason && `: ${item.reason}`}
          </li>
        ))}
      </ol>
    </section>
  );
}