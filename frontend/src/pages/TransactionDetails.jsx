
import { useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import TransactionActions from "../components/TransactionActions";
import TransactionHistory from "../components/TransactionHistory";
import ErrorMessage from "../components/ErrorMessage";
import { getTransactionActions } from "../utils/transactionRules";
import {
  getDemoTransactions,
  saveDemoTransactions
} from "../data/demoTransactionStore";

export default function TransactionDetails() {
  const { id } = useParams();
  const [params] = useSearchParams();

  const userId = Number(params.get("user") || 1);

  const [transactions, setTransactions] =
    useState(getDemoTransactions);

  const transaction = transactions.find(
    (item) => String(item.id) === id
  );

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

  function handleAction(newStatus, reason) {
    const allowed = getTransactionActions(
      transaction.status,
      role,
      transaction.pickupEnd
    );

    if (!allowed.includes(newStatus)) {
      return;
    }

    if (
      transaction.status === "in_progress" &&
      newStatus === "cancelled" &&
      !reason?.trim()
    ) {
      return;
    }

    const updated = transactions.map((item) =>
      item.id === transaction.id
        ? {
            ...item,
            status: newStatus,
            history: [
              ...(item.history || []),
              {
                status: newStatus,
                changedAt: new Date().toISOString(),
                reason: reason
              }
            ]
          }
        : item
    );

    saveDemoTransactions(updated);
    setTransactions(updated);
  }

  return (
    <section>
      <h2>Transaction Details</h2>

      <p>Transaction ID: {transaction.id}</p>

      <h3>{transaction.title}</h3>

      <p>Current status: {transaction.status}</p>
      <p>Quantity: {transaction.quantity}</p>
      <p>User role: {role}</p>

      <p>
        Total: {(transaction.totalPrice / 100).toFixed(2)} AZN
      </p>

      {transaction.pickupEnd && (
        <p>
          Pickup ends:{" "}
          {new Date(transaction.pickupEnd).toLocaleString()}
        </p>
      )}

      <TransactionActions
        key={`${id}-${userId}-${transaction.status}`}
        status={transaction.status}
        role={role}
        pickupEnd={transaction.pickupEnd}
        onAction={handleAction}
      />

      <TransactionHistory
        history={transaction.history}
      />

      <Link to={`/transactions?user=${userId}`}>
        Back to Transactions
      </Link>
    </section>
  );
}
