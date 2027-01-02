
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import TransactionCard from "../components/TransactionCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import { getTransactions } from "../api/transactionsApi";

export default function TransactionsPage() {
  const [params, setParams] = useSearchParams();
  const userId = params.get("user") || "usr-001";

  return (
    <section>
      <h2>My Transactions</h2>

      <label>
        Test user:{" "}
        <select
          value={userId}
          onChange={(e) =>
            setParams({ user: e.target.value })
          }
        >
          <option value="usr-001">Business</option>
          <option value="usr-021">Customer</option>
        </select>
      </label>

      <TransactionList
        key={userId}
        userId={userId}
      />
    </section>
  );
}

function TransactionList({ userId }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadTransactions() {
      setLoading(true);
      setError("");

      try {
        const result = await getTransactions(userId);

        if (!ignore) {
          setTransactions(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadTransactions();

    return () => {
      ignore = true;
    };
  }, [userId, refreshKey]);

  const incoming = transactions.filter(
    (item) => item.providerId === userId
  );

  const outgoing = transactions.filter(
    (item) => item.consumerId === userId
  );

  if (loading) return <Loading />;

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => setRefreshKey((key) => key + 1)}
      />
    );
  }

  return (
    <>
      <h3>Incoming Requests ({incoming.length})</h3>

      {incoming.length === 0 && (
        <p>No incoming requests.</p>
      )}

      {incoming.map((transaction) => (
        <TransactionCard
          key={transaction.id}
          transaction={transaction}
          userId={userId}
        />
      ))}

      <h3>Outgoing Requests ({outgoing.length})</h3>

      {outgoing.length === 0 && (
        <p>No outgoing requests.</p>
      )}

      {outgoing.map((transaction) => (
        <TransactionCard
          key={transaction.id}
          transaction={transaction}
          userId={userId}
        />
      ))}
    </>
  );
}
