
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useUser } from "../shared/UserContext.jsx";

import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import TransactionActions from "../components/TransactionActions";
import TransactionHistory from "../components/TransactionHistory";

import {
  getTransactionById,
  updateTransactionStatus
} from "../api/transactionsApi";

export default function TransactionDetails() {
  const { id } = useParams();
  const { user, loading, error } = useUser();

  if (loading) return <Loading />;

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!user) {
    return <p>Please select a user first.</p>;
  }

  return (
    <TransactionContent
      key={`${id}-${user.id}`}
      id={id}
      userId={user.id}
    />
  );
}

function TransactionContent({ id, userId }) {
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadTransaction() {
      setLoading(true);
      setError("");

      try {
        const result = await getTransactionById(id, userId);

        if (!ignore) {
          setTransaction(result);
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

    loadTransaction();

    return () => {
      ignore = true;
    };
  }, [id, userId, refreshKey]);

  async function handleAction(status, reason) {
    if (busy) return;

    setBusy(true);
    setActionError("");

    try {
      await updateTransactionStatus(
        id,
        status,
        userId,
        reason
      );
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoading(true);
      setRefreshKey((key) => key + 1);
      setBusy(false);
    }
  }

  if (loading) return <Loading />;

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => setRefreshKey((key) => key + 1)}
      />
    );
  }

  if (!transaction) {
    return <ErrorMessage message="Transaction not found." />;
  }

  const role =
    transaction.providerId === userId
      ? "provider"
      : transaction.consumerId === userId
        ? "consumer"
        : null;

  if (!role) {
    return <ErrorMessage message="Access denied." />;
  }

  const snapshot = transaction.listingSnapshot;

  return (
    <section>
      <h2>Transaction Details</h2>

      <p>Transaction ID: {transaction.id}</p>

      <h3>{snapshot.title}</h3>

      <p>Status: {transaction.status}</p>
      <p>Quantity: {transaction.quantity}</p>
      <p>User role: {role}</p>

      <p>
        Total: {(transaction.totalPrice / 100).toFixed(2)} AZN
      </p>

      <p>Pickup location: {snapshot.pickupLocation}</p>

      <p>
        Pickup starts:{" "}
        {new Date(snapshot.startAt).toLocaleString()}
      </p>

      <p>
        Pickup ends:{" "}
        {new Date(snapshot.endAt).toLocaleString()}
      </p>

      {actionError && (
        <ErrorMessage message={actionError} />
      )}

      <TransactionActions
        key={transaction.status}
        status={transaction.status}
        role={role}
        pickupEnd={snapshot.endAt}
        pickupStart={snapshot.startAt}
        onAction={handleAction}
        busy={busy}
      />

      <TransactionHistory
        history={transaction.statusHistory}
      />

      <Link to="/transactions">
        Back to Transactions
      </Link>
    </section>
  );
}
