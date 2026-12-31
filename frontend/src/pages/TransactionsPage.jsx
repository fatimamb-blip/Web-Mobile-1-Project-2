import { useSearchParams } from "react-router-dom";
import TransactionCard from "../components/TransactionCard";
import { getDemoTransactions } from "../data/demoTransactionStore";

export default function TransactionsPage() {
  const [params, setParams] = useSearchParams();
  const userId = Number(params.get("user") || 1);
  const demoTransactions = getDemoTransactions();
  const incoming = demoTransactions.filter(
    (transaction) => transaction.providerId === userId
  );

  const outgoing = demoTransactions.filter(
    (transaction) => transaction.consumerId === userId
  );

  return (
    <section>
      <h2>My Transactions</h2>

      <label>
        Demo user:{" "}
        <select
          value={userId}
          onChange={(e) => setParams({ user: e.target.value })}
        >
          <option value={1}>Business</option>
          <option value={2}>Customer</option>
        </select>
      </label>

      <h3>Incoming Requests</h3>

      {incoming.length === 0 && <p>No incoming requests.</p>}

      {incoming.map((transaction) => (
        <TransactionCard
          key={transaction.id}
          transaction={transaction}
          userId={userId}
        />
      ))}

      <h3>Outgoing Requests</h3>

      {outgoing.length === 0 && <p>No outgoing requests.</p>}

      {outgoing.map((transaction) => (
        <TransactionCard
          key={transaction.id}
          transaction={transaction}
          userId={userId}
        />
      ))}
    </section>
  );
}